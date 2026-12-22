import React, { useEffect, useState } from 'react';
import logger from '@/shared/infrastructure/logging/logger';
import {
  Alert,
  Box,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  MenuItem,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';
import AssignmentIcon from '@mui/icons-material/Assignment';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CloseIcon from '@mui/icons-material/Close';
import SaveIcon from '@mui/icons-material/Save';
import ActionButton from '@/shared/presentation/components/ActionButton';
import SearchableSelect from '@/shared/presentation/components/SearchableSelect';
import SearchableTablePagination from '@/shared/presentation/components/SearchableTablePagination';
import TableActionMenu from '@/shared/presentation/components/TableActionMenu';
import {
  listarSolicitacoesDpo,
  responderSolicitacaoDpo,
  SolicitacaoDpoResponse,
} from '@/contextos/governanca/infrastructure/http/consentimentoPublico';
import { DIALOG_CONTENT_SCROLL_SX } from '@/shared/presentation/theme/dialogStyles';
import { formatDateBr } from '@/shared/utils/masks';
import { useNotification } from '@/shared/presentation/context/NotificationContext';
import { extractErrorMessage } from '@/shared/utils/errorUtils';

/** Seção de atendimento às solicitações de titulares ao DPO (DSAR - Arts. 18 e 19 LGPD). */
export const DpoSolicitacoesSection: React.FC = () => {
  const { showSuccess, showError } = useNotification();

  const [solicitacoes, setSolicitacoes] = useState<SolicitacaoDpoResponse[]>([]);
  const [loadingSolicitacoes, setLoadingSolicitacoes] = useState(false);
  const [solicitacaoSelecionada, setSolicitacaoSelecionada] =
    useState<SolicitacaoDpoResponse | null>(null);
  const [openModalResposta, setOpenModalResposta] = useState(false);
  const [respostaTexto, setRespostaTexto] = useState('');
  const [statusResposta, setStatusResposta] = useState<'ATENDIDA' | 'REJEITADA' | 'EM_ANALISE'>(
    'ATENDIDA',
  );
  const [pageDsar, setPageDsar] = useState(0);
  const [rowsPerPageDsar, setRowsPerPageDsar] = useState(10);

  const carregarSolicitacoes = async () => {
    setLoadingSolicitacoes(true);
    try {
      const dados = await listarSolicitacoesDpo();
      setSolicitacoes(dados);
    } catch (err) {
      logger.debug('Listagem de solicitações DPO indisponível para o perfil atual.', {
        componente: 'DpoSolicitacoesSection',
        detalhes: err instanceof Error ? err.message : String(err),
      });
    } finally {
      setLoadingSolicitacoes(false);
    }
  };

  useEffect(() => {
    carregarSolicitacoes();
  }, []);

  const handleAbrirRespostaSolicitacao = (sol: SolicitacaoDpoResponse) => {
    setSolicitacaoSelecionada(sol);
    setRespostaTexto(sol.resposta || '');
    setStatusResposta(sol.status === 'RECEBIDA' ? 'ATENDIDA' : sol.status);
    setOpenModalResposta(true);
  };

  const handleSalvarRespostaSolicitacao = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!solicitacaoSelecionada) return;
    try {
      await responderSolicitacaoDpo(solicitacaoSelecionada.id, {
        resposta: respostaTexto.trim(),
        status: statusResposta,
      });
      setOpenModalResposta(false);
      showSuccess('Resposta ao titular registrada com sucesso.');
      await carregarSolicitacoes();
    } catch (err) {
      showError(extractErrorMessage(err, 'Falha ao responder solicitação do titular.'));
    }
  };

  return (
    <>
      <Card variant="outlined" sx={{ borderRadius: 2 }}>
        <CardContent>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1 }}>
            <AssignmentIcon color="primary" />
            <Typography variant="h6" sx={{ fontWeight: 700 }}>
              Solicitações de Titulares ao DPO (DSAR - Arts. 18 e 19 LGPD)
            </Typography>
          </Box>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5 }}>
            Controle de pedidos de confirmação, correção, acesso e esclarecimentos recebidos através
            dos canais de transparência. Prazo legal de resposta: 15 dias.
          </Typography>

          {loadingSolicitacoes ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
              <CircularProgress size={32} />
            </Box>
          ) : solicitacoes.length === 0 ? (
            <Alert severity="info" variant="outlined">
              Nenhuma solicitação de titular pendente no momento.
            </Alert>
          ) : (
            <TableContainer component={Paper} variant="outlined">
              <Table size="small">
                <TableHead sx={{ backgroundColor: 'action.hover' }}>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 600 }}>Protocolo</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>Titular</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>Tipo de Solicitação</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>Data Abertura</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 600 }}>
                      Ações
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {solicitacoes
                    .slice(pageDsar * rowsPerPageDsar, pageDsar * rowsPerPageDsar + rowsPerPageDsar)
                    .map((sol) => (
                      <TableRow
                        key={sol.id}
                        hover
                        role="button"
                        tabIndex={0}
                        sx={{ cursor: 'pointer' }}
                        onClick={() => handleAbrirRespostaSolicitacao(sol)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            handleAbrirRespostaSolicitacao(sol);
                          }
                        }}
                      >
                        <TableCell sx={{ fontWeight: 600, fontSize: '0.8rem' }}>
                          {sol.protocolo.slice(0, 8)}...
                        </TableCell>
                        <TableCell>
                          <Typography variant="subtitle2" sx={{ fontSize: '0.85rem' }}>
                            {sol.titularNome}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {sol.titularEmail}
                          </Typography>
                        </TableCell>
                        <TableCell sx={{ fontSize: '0.8rem' }}>{sol.tipoSolicitacao}</TableCell>
                        <TableCell sx={{ fontSize: '0.8rem' }}>
                          {formatDateBr(sol.criadoEmUtc)}
                        </TableCell>
                        <TableCell>
                          <Chip
                            size="small"
                            label={sol.status}
                            color={
                              sol.status === 'ATENDIDA'
                                ? 'success'
                                : sol.status === 'RECEBIDA'
                                  ? 'warning'
                                  : 'default'
                            }
                          />
                        </TableCell>
                        <TableCell align="right" onClick={(e) => e.stopPropagation()}>
                          <TableActionMenu
                            actions={[
                              {
                                label: 'Responder / Detalhes',
                                icon: <CheckCircleIcon fontSize="small" color="primary" />,
                                onClick: () => handleAbrirRespostaSolicitacao(sol),
                              },
                            ]}
                          />
                        </TableCell>
                      </TableRow>
                    ))}
                </TableBody>
                <SearchableTablePagination
                  colSpan={6}
                  count={solicitacoes.length}
                  page={pageDsar}
                  rowsPerPage={rowsPerPageDsar}
                  onPageChange={(_, p) => setPageDsar(p)}
                  onRowsPerPageChange={(e) => {
                    setRowsPerPageDsar(parseInt(e.target.value, 10));
                    setPageDsar(0);
                  }}
                />
              </Table>
            </TableContainer>
          )}
        </CardContent>
      </Card>

      {solicitacaoSelecionada && (
        <Dialog
          open={openModalResposta}
          onClose={() => setOpenModalResposta(false)}
          maxWidth="sm"
          fullWidth
        >
          <form onSubmit={handleSalvarRespostaSolicitacao} noValidate>
            <DialogTitle>Atender Solicitação de Titular</DialogTitle>
            <DialogContent dividers sx={DIALOG_CONTENT_SCROLL_SX}>
              <Stack spacing={2}>
                <Typography variant="body2">
                  <strong>Protocolo:</strong> {solicitacaoSelecionada.protocolo}
                </Typography>
                <Typography variant="body2">
                  <strong>Titular:</strong> {solicitacaoSelecionada.titularNome} (
                  {solicitacaoSelecionada.titularEmail})
                </Typography>
                <Typography variant="body2">
                  <strong>Tipo:</strong> {solicitacaoSelecionada.tipoSolicitacao}
                </Typography>
                <Card variant="outlined" sx={{ borderRadius: 2, p: 1.5, bgcolor: 'action.hover' }}>
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    sx={{ display: 'block', fontWeight: 600 }}
                  >
                    Mensagem do Titular:
                  </Typography>
                  <Typography variant="body2">{solicitacaoSelecionada.mensagem}</Typography>
                </Card>
                <FormControl fullWidth size="small">
                  <SearchableSelect
                    labelId="status-dsar-label"
                    label="Status do Parecer"
                    value={statusResposta}
                    onChange={(e) =>
                      setStatusResposta(e.target.value as 'ATENDIDA' | 'REJEITADA' | 'EM_ANALISE')
                    }
                  >
                    <MenuItem value="EM_ANALISE">Em Análise</MenuItem>
                    <MenuItem value="ATENDIDA">Atendida</MenuItem>
                    <MenuItem value="REJEITADA">Rejeitada (com fundamentação)</MenuItem>
                  </SearchableSelect>
                </FormControl>
                <TextField
                  fullWidth
                  multiline
                  rows={4}
                  size="small"
                  label="Resposta Fundamentada ao Titular"
                  value={respostaTexto}
                  onChange={(e) => setRespostaTexto(e.target.value)}
                  required
                />
              </Stack>
            </DialogContent>
            <DialogActions sx={{ px: 3, py: 2 }}>
              <ActionButton
                title="Fechar"
                icon={<CloseIcon />}
                onClick={() => setOpenModalResposta(false)}
                color="secondary"
              />
              <ActionButton
                type="submit"
                title="Salvar Resposta"
                icon={<SaveIcon />}
                color="primary"
              />
            </DialogActions>
          </form>
        </Dialog>
      )}
    </>
  );
};
