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
  Divider,
  FormControl,
  FormControlLabel,
  Grid,
  MenuItem,
  Paper,
  Stack,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import CloseIcon from '@mui/icons-material/Close';
import SaveIcon from '@mui/icons-material/Save';
import SecurityIcon from '@mui/icons-material/Security';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import ActionButton from '@/shared/presentation/components/ActionButton';
import SearchableSelect from '@/shared/presentation/components/SearchableSelect';
import SearchableTablePagination from '@/shared/presentation/components/SearchableTablePagination';
import TableActionMenu from '@/shared/presentation/components/TableActionMenu';
import {
  AtualizarStatusIncidentePayload,
  GravidadeIncidente,
  IncidenteSeguranca,
  StatusIncidente,
  atualizarIncidenteSeguranca,
  listarIncidentesSeguranca,
  registrarIncidenteSeguranca,
} from '@/contextos/governanca/infrastructure/http/incidentesSeguranca';
import { DIALOG_CONTENT_SCROLL_SX } from '@/shared/presentation/theme/dialogStyles';
import { formatDateBr } from '@/shared/utils/masks';
import { useNotification } from '@/shared/presentation/context/NotificationContext';
import { extractErrorMessage } from '@/shared/utils/errorUtils';

const getGravidadeColor = (gravidade: GravidadeIncidente) => {
  switch (gravidade) {
    case 'BAIXA':
      return 'info';
    case 'MEDIA':
      return 'warning';
    case 'ALTA':
    case 'CRITICA':
      return 'error';
    default:
      return 'default';
  }
};

/** Seção de registro e despacho de incidentes de segurança (Art. 48 LGPD / Res. ANPD nº 15/2024). */
export const DpoIncidentesSection: React.FC = () => {
  const { showSuccess, showError } = useNotification();

  const [incidentes, setIncidentes] = useState<IncidenteSeguranca[]>([]);
  const [loadingIncidentes, setLoadingIncidentes] = useState(false);
  const [openModalNovo, setOpenModalNovo] = useState(false);
  const [openModalDetalhes, setOpenModalDetalhes] = useState(false);
  const [incidenteSelecionado, setIncidenteSelecionado] = useState<IncidenteSeguranca | null>(null);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const [novoTitulo, setNovoTitulo] = useState('');
  const [novoDescricao, setNovoDescricao] = useState('');
  const [novoTipoDado, setNovoTipoDado] = useState('Dados cadastrais civis');
  const [novoGravidade, setNovoGravidade] = useState<GravidadeIncidente>('MEDIA');
  const [novoDataOcorrencia, setNovoDataOcorrencia] = useState(new Date().toISOString().slice(0, 16));
  const [novoDataDeteccao, setNovoDataDeteccao] = useState(new Date().toISOString().slice(0, 16));
  const [novoMedidas, setNovoMedidas] = useState('');

  const [editStatus, setEditStatus] = useState<StatusIncidente>('EM_ANALISE');
  const [editNotificadoAnpd, setEditNotificadoAnpd] = useState(false);
  const [editProtocoloAnpd, setEditProtocoloAnpd] = useState('');
  const [editNotificadoTitulares, setEditNotificadoTitulares] = useState(false);
  const [editRiscoAvaliado, setEditRiscoAvaliado] = useState(true);
  const [editComplementarEnviada, setEditComplementarEnviada] = useState(false);
  const [editMedidas, setEditMedidas] = useState('');

  const carregarIncidentes = async () => {
    setLoadingIncidentes(true);
    try {
      const dados = await listarIncidentesSeguranca();
      setIncidentes(dados);
    } catch (err) {
      logger.debug('Listagem de incidentes indisponível para o perfil atual.', {
        componente: 'DpoIncidentesSection',
        detalhes: err instanceof Error ? err.message : String(err),
      });
    } finally {
      setLoadingIncidentes(false);
    }
  };

  useEffect(() => {
    carregarIncidentes();
  }, []);

  const handleCriarIncidente = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await registrarIncidenteSeguranca({
        titulo: novoTitulo,
        descricao: novoDescricao,
        tipoDadoAfetado: novoTipoDado,
        categoriaGravidade: novoGravidade,
        dataOcorrencia: new Date(novoDataOcorrencia).toISOString(),
        dataDeteccao: new Date(novoDataDeteccao).toISOString(),
        medidasMitigacao: novoMedidas || undefined,
      });
      setOpenModalNovo(false);
      setNovoTitulo('');
      setNovoDescricao('');
      setNovoMedidas('');
      showSuccess('Incidente registrado com sucesso.');
      await carregarIncidentes();
    } catch (err) {
      showError(extractErrorMessage(err, 'Falha ao registrar incidente.'));
    }
  };

  const handleAbrirDetalhes = (incidente: IncidenteSeguranca) => {
    setIncidenteSelecionado(incidente);
    setEditStatus(incidente.status);
    setEditNotificadoAnpd(incidente.notificadoAnpd);
    setEditProtocoloAnpd(incidente.protocoloAnpd || '');
    setEditNotificadoTitulares(incidente.notificadoTitulares);
    setEditRiscoAvaliado(incidente.riscoRelevanteAvaliado ?? true);
    setEditComplementarEnviada(Boolean(incidente.comunicacaoComplementarEmUtc));
    setEditMedidas(incidente.medidasMitigacao || '');
    setOpenModalDetalhes(true);
  };

  const handleSalvarDespacho = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!incidenteSelecionado) return;

    const payload: AtualizarStatusIncidentePayload = {
      status: editStatus,
      notificadoAnpd: editNotificadoAnpd,
      protocoloAnpd: editProtocoloAnpd.trim() || undefined,
      notificadoTitulares: editNotificadoTitulares,
      medidasMitigacao: editMedidas.trim() || undefined,
      dataNotificacaoAnpd: editNotificadoAnpd ? new Date().toISOString() : undefined,
      dataNotificacaoTitulares: editNotificadoTitulares ? new Date().toISOString() : undefined,
      riscoRelevanteAvaliado: editRiscoAvaliado,
      comunicacaoComplementarEmUtc: editComplementarEnviada
        ? (incidenteSelecionado.comunicacaoComplementarEmUtc || new Date().toISOString())
        : undefined,
    };

    try {
      await atualizarIncidenteSeguranca(incidenteSelecionado.id, payload);
      setOpenModalDetalhes(false);
      showSuccess('Despacho do incidente atualizado com sucesso.');
      await carregarIncidentes();
    } catch (err) {
      showError(extractErrorMessage(err, 'Falha ao salvar despacho do incidente.'));
    }
  };

  return (
    <>
      <Card variant="outlined" sx={{ borderRadius: 2 }}>
        <CardContent>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
              <WarningAmberIcon color="warning" />
              <Typography variant="h6" sx={{ fontWeight: 700 }}>
                Comunicação e Gestão de Incidentes de Segurança (Art. 48 LGPD)
              </Typography>
            </Box>
            <ActionButton
              title="Registrar Novo Incidente"
              icon={<AddIcon />}
              onClick={() => setOpenModalNovo(true)}
              color="primary"
            />
          </Box>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            O controlador deve comunicar à autoridade nacional (ANPD) e aos titulares a ocorrência de
            incidentes de segurança que possam acarretar risco ou dano relevante, em prazo razoável
            (Resolução CD/ANPD nº 15/2024).
          </Typography>

          {loadingIncidentes ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
              <CircularProgress size={32} />
            </Box>
          ) : incidentes.length === 0 ? (
            <Alert severity="success" variant="outlined">
              Nenhum incidente de segurança registrado. A infraestrutura e a governança operam em
              conformidade.
            </Alert>
          ) : (
            <TableContainer component={Paper} variant="outlined">
              <Table size="small">
                <TableHead sx={{ backgroundColor: 'action.hover' }}>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 600 }}>Título da Ocorrência</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>Gravidade</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>Data de Detecção</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>Notificado ANPD</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 600 }}>
                      Ações
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {incidentes.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).map((inc) => (
                    <TableRow
                      key={inc.id}
                      hover
                      role="button"
                      tabIndex={0}
                      sx={{ cursor: 'pointer' }}
                      onClick={() => handleAbrirDetalhes(inc)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          handleAbrirDetalhes(inc);
                        }
                      }}
                    >
                      <TableCell sx={{ fontWeight: 600 }}>{inc.titulo}</TableCell>
                      <TableCell>
                        <Chip
                          size="small"
                          label={inc.categoriaGravidade}
                          color={getGravidadeColor(inc.categoriaGravidade)}
                        />
                      </TableCell>
                      <TableCell>{formatDateBr(inc.dataDeteccao)}</TableCell>
                      <TableCell>
                        {inc.notificadoAnpd ? (
                          <Chip size="small" label="Sim" color="success" />
                        ) : (
                          <Chip size="small" label="Pendente" color="warning" />
                        )}
                      </TableCell>
                      <TableCell>
                        <Chip size="small" label={inc.status.replace('_', ' ')} />
                      </TableCell>
                      <TableCell align="right" onClick={(e) => e.stopPropagation()}>
                        <TableActionMenu
                          actions={[
                            {
                              label: 'Visualizar / Despachar',
                              icon: <SecurityIcon fontSize="small" color="primary" />,
                              onClick: () => handleAbrirDetalhes(inc),
                            },
                          ]}
                        />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
                <SearchableTablePagination
                  colSpan={6}
                  count={incidentes.length}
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

      <Dialog open={openModalNovo} onClose={() => setOpenModalNovo(false)} maxWidth="sm" fullWidth>
        <form onSubmit={handleCriarIncidente} noValidate>
          <DialogTitle>Registrar Ocorrência de Incidente de Segurança</DialogTitle>
          <DialogContent dividers sx={DIALOG_CONTENT_SCROLL_SX}>
            <Stack spacing={2.5}>
              <TextField
                required
                fullWidth
                size="small"
                label="Título do Incidente"
                value={novoTitulo}
                onChange={(e) => setNovoTitulo(e.target.value)}
              />
              <Grid container spacing={2}>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <FormControl fullWidth size="small">
                    <SearchableSelect
                      labelId="gravidade-label"
                      label="Gravidade Estimada"
                      value={novoGravidade}
                      onChange={(e) => setNovoGravidade(e.target.value as GravidadeIncidente)}
                    >
                      <MenuItem value="BAIXA">Baixa</MenuItem>
                      <MenuItem value="MEDIA">Média</MenuItem>
                      <MenuItem value="ALTA">Alta</MenuItem>
                      <MenuItem value="CRITICA">Crítica</MenuItem>
                    </SearchableSelect>
                  </FormControl>
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    required
                    fullWidth
                    size="small"
                    label="Tipo de Dado Afetado"
                    value={novoTipoDado}
                    onChange={(e) => setNovoTipoDado(e.target.value)}
                  />
                </Grid>
              </Grid>
              <Grid container spacing={2}>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    required
                    fullWidth
                    size="small"
                    type="datetime-local"
                    label="Data/Hora da Ocorrência"
                    slotProps={{ inputLabel: { shrink: true } }}
                    value={novoDataOcorrencia}
                    onChange={(e) => setNovoDataOcorrencia(e.target.value)}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    required
                    fullWidth
                    size="small"
                    type="datetime-local"
                    label="Data/Hora da Detecção"
                    slotProps={{ inputLabel: { shrink: true } }}
                    value={novoDataDeteccao}
                    onChange={(e) => setNovoDataDeteccao(e.target.value)}
                  />
                </Grid>
              </Grid>
              <TextField
                required
                fullWidth
                multiline
                rows={3}
                size="small"
                label="Descrição Detalhada do Evento"
                value={novoDescricao}
                onChange={(e) => setNovoDescricao(e.target.value)}
              />
              <TextField
                fullWidth
                multiline
                rows={2}
                size="small"
                label="Medidas de Contenção Imediatas"
                value={novoMedidas}
                onChange={(e) => setNovoMedidas(e.target.value)}
              />
            </Stack>
          </DialogContent>
          <DialogActions sx={{ px: 3, py: 2 }}>
            <ActionButton
              title="Cancelar"
              icon={<CloseIcon />}
              onClick={() => setOpenModalNovo(false)}
              color="secondary"
            />
            <ActionButton
              type="submit"
              title="Registrar Incidente"
              icon={<SaveIcon />}
              color="primary"
            />
          </DialogActions>
        </form>
      </Dialog>

      {incidenteSelecionado && (
        <Dialog
          open={openModalDetalhes}
          onClose={() => setOpenModalDetalhes(false)}
          maxWidth="md"
          fullWidth
        >
          <form onSubmit={handleSalvarDespacho} noValidate>
            <DialogTitle>Despacho do Incidente: {incidenteSelecionado.titulo}</DialogTitle>
            <DialogContent dividers sx={DIALOG_CONTENT_SCROLL_SX}>
              <Stack spacing={2.5}>
                <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
                  <Typography variant="body2">
                    <strong>Protocolo Interno:</strong> {incidenteSelecionado.id}
                  </Typography>
                  <Chip
                    size="small"
                    label={incidenteSelecionado.categoriaGravidade}
                    color={getGravidadeColor(incidenteSelecionado.categoriaGravidade)}
                  />
                </Box>
                <Typography variant="body2">{incidenteSelecionado.descricao}</Typography>
                <Alert severity={incidenteSelecionado.prazoVencido ? 'error' : 'info'} variant="outlined">
                  <strong>Prazos Res. CD/ANPD nº 15/2024:</strong> Comunicação inicial (3 dias úteis):{' '}
                  {incidenteSelecionado.prazoComunicacaoUtc
                    ? formatDateBr(incidenteSelecionado.prazoComunicacaoUtc)
                    : '—'}{' '}
                  • Comunicação complementar (20 dias úteis):{' '}
                  {incidenteSelecionado.prazoComplementarAnpdUtc
                    ? formatDateBr(incidenteSelecionado.prazoComplementarAnpdUtc)
                    : '—'}
                </Alert>
                <Divider />
                <Grid container spacing={2}>
                  <Grid size={{ xs: 12, sm: 4 }}>
                    <FormControl fullWidth size="small">
                      <SearchableSelect
                        labelId="status-label"
                        label="Status do Incidente"
                        value={editStatus}
                        onChange={(e) => setEditStatus(e.target.value as StatusIncidente)}
                      >
                        <MenuItem value="EM_ANALISE">Em Análise</MenuItem>
                        <MenuItem value="CONTIDO">Contido</MenuItem>
                        <MenuItem value="NOTIFICADO">Notificado</MenuItem>
                        <MenuItem value="ENCERRADO">Encerrado</MenuItem>
                      </SearchableSelect>
                    </FormControl>
                  </Grid>
                  <Grid size={{ xs: 12, sm: 4 }}>
                    <FormControl fullWidth size="small">
                      <SearchableSelect
                        labelId="anpd-label"
                        label="Notificado ANPD?"
                        value={editNotificadoAnpd ? 'sim' : 'nao'}
                        onChange={(e) => setEditNotificadoAnpd(e.target.value === 'sim')}
                      >
                        <MenuItem value="nao">Não</MenuItem>
                        <MenuItem value="sim">Sim, comunicado à ANPD</MenuItem>
                      </SearchableSelect>
                    </FormControl>
                  </Grid>
                  <Grid size={{ xs: 12, sm: 4 }}>
                    <TextField
                      fullWidth
                      size="small"
                      label="Protocolo ANPD"
                      disabled={!editNotificadoAnpd}
                      value={editProtocoloAnpd}
                      onChange={(e) => setEditProtocoloAnpd(e.target.value)}
                    />
                  </Grid>
                </Grid>
                <Grid container spacing={2}>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <FormControlLabel
                      control={
                        <Switch
                          size="small"
                          checked={editRiscoAvaliado}
                          onChange={(e) => setEditRiscoAvaliado(e.target.checked)}
                        />
                      }
                      label="Avaliação de risco relevante concluída"
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <FormControlLabel
                      control={
                        <Switch
                          size="small"
                          checked={editComplementarEnviada}
                          onChange={(e) => setEditComplementarEnviada(e.target.checked)}
                        />
                      }
                      label="Comunicação complementar enviada à ANPD (20 dias úteis)"
                    />
                  </Grid>
                </Grid>
                <TextField
                  fullWidth
                  multiline
                  rows={3}
                  size="small"
                  label="Parecer do DPO e Medidas de Remediação"
                  value={editMedidas}
                  onChange={(e) => setEditMedidas(e.target.value)}
                />
              </Stack>
            </DialogContent>
            <DialogActions sx={{ px: 3, py: 2 }}>
              <ActionButton
                title="Fechar"
                icon={<CloseIcon />}
                onClick={() => setOpenModalDetalhes(false)}
                color="secondary"
              />
              <ActionButton
                type="submit"
                title="Salvar Despacho"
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
