import React, { useEffect, useState } from 'react';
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
  FormControlLabel,
  Grid,
  MenuItem,
  Paper,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
  Stack,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import AssessmentIcon from '@mui/icons-material/Assessment';
import CloseIcon from '@mui/icons-material/Close';
import EditIcon from '@mui/icons-material/Edit';
import SaveIcon from '@mui/icons-material/Save';
import ActionButton from '@/shared/presentation/components/ActionButton';
import SearchableSelect from '@/shared/presentation/components/SearchableSelect';
import SearchableTablePagination from '@/shared/presentation/components/SearchableTablePagination';
import TableActionMenu from '@/shared/presentation/components/TableActionMenu';
import {
  NivelRiscoRipd,
  RipdAvaliacao,
  SalvarRipdPayload,
  StatusRipd,
  atualizarRipd,
  criarRipd,
  listarRipd,
} from '@/contextos/governanca/infrastructure/http/governancaLgpd';
import { DIALOG_CONTENT_SCROLL_SX } from '@/shared/presentation/theme/dialogStyles';
import { useNotification } from '@/shared/presentation/context/NotificationContext';
import { extractErrorMessage } from '@/shared/utils/errorUtils';
import logger from '@/shared/infrastructure/logging/logger';

const VAZIO: SalvarRipdPayload = {
  codigo: '',
  titulo: '',
  processoRelacionado: '',
  dadosSensiveisEnvolvidos: '',
  envolveMenores: false,
  nivelRisco: 'MEDIO',
  riscosIdentificados: '',
  medidasMitigacao: '',
  parecerDpo: '',
  status: 'RASCUNHO',
};

const riscoColor = (risco: NivelRiscoRipd) =>
  risco === 'ALTO' ? 'error' : risco === 'MEDIO' ? 'warning' : 'success';

const statusColor = (status: StatusRipd) =>
  status === 'APROVADO' ? 'success' : status === 'EM_REVISAO' ? 'warning' : 'default';

/** Gestão dos Relatórios de Impacto à Proteção de Dados (RIPD - Art. 38 LGPD). */
export const DpoRipdSection: React.FC = () => {
  const { showSuccess, showError } = useNotification();
  const [avaliacoes, setAvaliacoes] = useState<RipdAvaliacao[]>([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [modalOpen, setModalOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState<SalvarRipdPayload>(VAZIO);

  const carregar = async () => {
    setLoading(true);
    try {
      setAvaliacoes(await listarRipd());
    } catch (err) {
      logger.debug('RIPD indisponível para o perfil atual.', {
        componente: 'DpoRipdSection',
        detalhes: err instanceof Error ? err.message : String(err),
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    carregar();
  }, []);

  const abrirNovo = () => {
    setEditId(null);
    setForm(VAZIO);
    setModalOpen(true);
  };

  const abrirEdicao = (item: RipdAvaliacao) => {
    setEditId(item.id);
    setForm({
      codigo: item.codigo,
      titulo: item.titulo,
      processoRelacionado: item.processoRelacionado,
      dadosSensiveisEnvolvidos: item.dadosSensiveisEnvolvidos,
      envolveMenores: item.envolveMenores,
      nivelRisco: item.nivelRisco,
      riscosIdentificados: item.riscosIdentificados,
      medidasMitigacao: item.medidasMitigacao,
      parecerDpo: item.parecerDpo ?? '',
      status: item.status,
    });
    setModalOpen(true);
  };

  const handleSalvar = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editId) {
        await atualizarRipd(editId, form);
        showSuccess('RIPD atualizado com sucesso.');
      } else {
        await criarRipd(form);
        showSuccess('RIPD criado com sucesso.');
      }
      setModalOpen(false);
      await carregar();
    } catch (err) {
      showError(extractErrorMessage(err, 'Falha ao salvar RIPD.'));
    }
  };

  const visiveis = avaliacoes.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

  return (
    <>
      <Card variant="outlined" sx={{ borderRadius: 2 }}>
        <CardContent>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2, flexWrap: 'wrap', gap: 1 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
              <AssessmentIcon color="primary" />
              <Typography variant="h6" sx={{ fontWeight: 700 }}>
                Relatórios de Impacto à Proteção de Dados (RIPD - Art. 38 LGPD)
              </Typography>
            </Box>
            <ActionButton title="Novo RIPD" label="Novo RIPD" icon={<AddIcon />} onClick={abrirNovo} size="small" />
          </Box>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5 }}>
            Avaliações formais dos processos com dados religiosos sensíveis e tratamento de menores de 18 anos.
          </Typography>

          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
              <CircularProgress size={32} />
            </Box>
          ) : avaliacoes.length === 0 ? (
            <Alert severity="info" variant="outlined">Nenhuma avaliação RIPD registrada.</Alert>
          ) : (
            <TableContainer component={Paper} variant="outlined">
              <Table size="small">
                <TableHead sx={{ backgroundColor: 'action.hover' }}>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 600 }}>Título / Processo</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>Risco</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>Menores</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 600 }}>Ações</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {visiveis.map((item) => (
                    <TableRow
                      key={item.id}
                      hover
                      role="button"
                      tabIndex={0}
                      sx={{ cursor: 'pointer' }}
                      onClick={() => abrirEdicao(item)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          abrirEdicao(item);
                        }
                      }}
                    >
                      <TableCell>
                        <Typography variant="subtitle2" sx={{ fontSize: '0.85rem', fontWeight: 600 }}>
                          {item.titulo}
                        </Typography>
                        <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                          {item.codigo} — {item.processoRelacionado}
                        </Typography>
                      </TableCell>
                      <TableCell><Chip size="small" label={item.nivelRisco} color={riscoColor(item.nivelRisco)} /></TableCell>
                      <TableCell>
                        <Chip size="small" variant="outlined" label={item.envolveMenores ? 'Sim (Art. 14)' : 'Não'}
                          color={item.envolveMenores ? 'warning' : 'default'} />
                      </TableCell>
                      <TableCell><Chip size="small" label={item.status} color={statusColor(item.status)} /></TableCell>
                      <TableCell align="right" onClick={(e) => e.stopPropagation()}>
                        <TableActionMenu
                          actions={[
                            {
                              label: 'Visualizar / Editar',
                              icon: <EditIcon fontSize="small" color="primary" />,
                              onClick: () => abrirEdicao(item),
                            },
                          ]}
                        />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
                <SearchableTablePagination
                  colSpan={5}
                  count={avaliacoes.length}
                  page={page}
                  rowsPerPage={rowsPerPage}
                  onPageChange={(_, p) => setPage(p)}
                  onRowsPerPageChange={(e) => {
                    setRowsPerPage(parseInt(e.target.value, 10));
                    setPage(0);
                  }}
                />
              </Table>
            </TableContainer>
          )}
        </CardContent>
      </Card>

      <Dialog open={modalOpen} onClose={() => setModalOpen(false)} maxWidth="md" fullWidth>
        <form onSubmit={handleSalvar} noValidate>
          <DialogTitle>{editId ? 'Editar RIPD' : 'Novo RIPD'}</DialogTitle>
          <DialogContent dividers sx={DIALOG_CONTENT_SCROLL_SX}>
            <Stack spacing={2.5}>
              <Card variant="outlined" sx={{ borderRadius: 2 }}>
                <CardContent>
                  <Grid container spacing={2}>
                    <Grid size={{ xs: 12, sm: 4 }}>
                      <TextField required fullWidth size="small" label="Código" value={form.codigo}
                        onChange={(e) => setForm({ ...form, codigo: e.target.value })} />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 8 }}>
                      <TextField required fullWidth size="small" label="Título" value={form.titulo}
                        onChange={(e) => setForm({ ...form, titulo: e.target.value })} />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <TextField required fullWidth size="small" label="Processo Relacionado" value={form.processoRelacionado}
                        onChange={(e) => setForm({ ...form, processoRelacionado: e.target.value })} />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 3 }}>
                      <FormControl fullWidth size="small">
                        <SearchableSelect labelId="ripd-risco" label="Nível de Risco" value={form.nivelRisco}
                          onChange={(e) => setForm({ ...form, nivelRisco: e.target.value as NivelRiscoRipd })}>
                          <MenuItem value="BAIXO">Baixo</MenuItem>
                          <MenuItem value="MEDIO">Médio</MenuItem>
                          <MenuItem value="ALTO">Alto</MenuItem>
                        </SearchableSelect>
                      </FormControl>
                    </Grid>
                    <Grid size={{ xs: 12, sm: 3 }}>
                      <FormControl fullWidth size="small">
                        <SearchableSelect labelId="ripd-status" label="Status" value={form.status}
                          onChange={(e) => setForm({ ...form, status: e.target.value as StatusRipd })}>
                          <MenuItem value="RASCUNHO">Rascunho</MenuItem>
                          <MenuItem value="EM_REVISAO">Em Revisão</MenuItem>
                          <MenuItem value="APROVADO">Aprovado</MenuItem>
                        </SearchableSelect>
                      </FormControl>
                    </Grid>
                    <Grid size={{ xs: 12 }}>
                      <TextField required fullWidth size="small" label="Dados Sensíveis Envolvidos" value={form.dadosSensiveisEnvolvidos}
                        onChange={(e) => setForm({ ...form, dadosSensiveisEnvolvidos: e.target.value })} />
                    </Grid>
                    <Grid size={{ xs: 12 }}>
                      <TextField required fullWidth multiline rows={2} size="small" label="Riscos Identificados" value={form.riscosIdentificados}
                        onChange={(e) => setForm({ ...form, riscosIdentificados: e.target.value })} />
                    </Grid>
                    <Grid size={{ xs: 12 }}>
                      <TextField required fullWidth multiline rows={2} size="small" label="Medidas de Mitigação" value={form.medidasMitigacao}
                        onChange={(e) => setForm({ ...form, medidasMitigacao: e.target.value })} />
                    </Grid>
                    <Grid size={{ xs: 12 }}>
                      <TextField fullWidth multiline rows={2} size="small" label="Parecer do DPO" value={form.parecerDpo ?? ''}
                        onChange={(e) => setForm({ ...form, parecerDpo: e.target.value })} />
                    </Grid>
                    <Grid size={{ xs: 12 }}>
                      <FormControlLabel
                        control={<Switch size="small" checked={form.envolveMenores} onChange={(e) => setForm({ ...form, envolveMenores: e.target.checked })} />}
                        label="Envolve dados de crianças ou adolescentes (Art. 14 LGPD)"
                      />
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            </Stack>
          </DialogContent>
          <DialogActions sx={{ px: 3, py: 2 }}>
            <ActionButton title="Cancelar" icon={<CloseIcon />} onClick={() => setModalOpen(false)} color="secondary" />
            <ActionButton type="submit" title="Salvar" icon={<SaveIcon />} color="primary" />
          </DialogActions>
        </form>
      </Dialog>
    </>
  );
};
