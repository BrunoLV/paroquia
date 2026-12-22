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
  FormControlLabel,
  Grid,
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
import DownloadIcon from '@mui/icons-material/Download';
import EditIcon from '@mui/icons-material/Edit';
import MenuBookIcon from '@mui/icons-material/MenuBook';
import SaveIcon from '@mui/icons-material/Save';
import ActionButton from '@/shared/presentation/components/ActionButton';
import SearchableTablePagination from '@/shared/presentation/components/SearchableTablePagination';
import TableActionMenu from '@/shared/presentation/components/TableActionMenu';
import {
  RopaOperacao,
  SalvarRopaPayload,
  atualizarRopa,
  criarRopa,
  listarRopa,
} from '@/contextos/governanca/infrastructure/http/governancaLgpd';
import { DIALOG_CONTENT_SCROLL_SX } from '@/shared/presentation/theme/dialogStyles';
import { useNotification } from '@/shared/presentation/context/NotificationContext';
import { extractErrorMessage } from '@/shared/utils/errorUtils';
import logger from '@/shared/infrastructure/logging/logger';

const VAZIO: SalvarRopaPayload = {
  codigo: '',
  processo: '',
  finalidade: '',
  baseLegal: '',
  categoriaDados: '',
  categoriaTitulares: '',
  compartilhamento: '',
  prazoGuarda: '',
  medidasSeguranca: '',
  ativo: true,
};

/** Inventário persistido das operações de tratamento de dados (ROPA - Art. 37 LGPD). */
export const DpoRopaSection: React.FC = () => {
  const { showSuccess, showError } = useNotification();
  const [operacoes, setOperacoes] = useState<RopaOperacao[]>([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [modalOpen, setModalOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState<SalvarRopaPayload>(VAZIO);

  const carregar = async () => {
    setLoading(true);
    try {
      setOperacoes(await listarRopa());
    } catch (err) {
      logger.debug('ROPA indisponível para o perfil atual.', {
        componente: 'DpoRopaSection',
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

  const abrirEdicao = (op: RopaOperacao) => {
    setEditId(op.id);
    setForm({
      codigo: op.codigo,
      processo: op.processo,
      finalidade: op.finalidade,
      baseLegal: op.baseLegal,
      categoriaDados: op.categoriaDados,
      categoriaTitulares: op.categoriaTitulares,
      compartilhamento: op.compartilhamento,
      prazoGuarda: op.prazoGuarda,
      medidasSeguranca: op.medidasSeguranca,
      ativo: op.ativo,
    });
    setModalOpen(true);
  };

  const handleSalvar = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editId) {
        await atualizarRopa(editId, form);
        showSuccess('Operação ROPA atualizada com sucesso.');
      } else {
        await criarRopa(form);
        showSuccess('Operação ROPA registrada com sucesso.');
      }
      setModalOpen(false);
      await carregar();
    } catch (err) {
      showError(extractErrorMessage(err, 'Falha ao salvar operação ROPA.'));
    }
  };

  const handleExportar = () => {
    const payload = {
      geradoEmUtc: new Date().toISOString(),
      fundamentoLegal: 'Art. 37 da Lei nº 13.709/2018 (LGPD)',
      operacoes,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ROPA-Paroquia-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showSuccess('Inventário de Operações (ROPA) exportado com sucesso.');
  };

  const visiveis = operacoes.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

  return (
    <>
      <Card variant="outlined" sx={{ borderRadius: 2 }}>
        <CardContent>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2, flexWrap: 'wrap', gap: 1 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
              <MenuBookIcon color="primary" />
              <Typography variant="h6" sx={{ fontWeight: 700 }}>
                Registro das Operações de Tratamento (ROPA - Art. 37 LGPD)
              </Typography>
            </Box>
            <Stack direction="row" spacing={1}>
              <ActionButton
                title="Nova operação ROPA"
                label="Nova Operação"
                icon={<AddIcon />}
                onClick={abrirNovo}
                size="small"
              />
              <ActionButton
                title="Exportar ROPA Oficial"
                label="Exportar ROPA (JSON)"
                icon={<DownloadIcon />}
                onClick={handleExportar}
                variant="outlined"
                size="small"
              />
            </Stack>
          </Box>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5 }}>
            Inventário persistido das operações e bases legais efetivamente aplicadas para apresentação à ANPD ou à Diocese.
          </Typography>

          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
              <CircularProgress size={32} />
            </Box>
          ) : operacoes.length === 0 ? (
            <Alert severity="info" variant="outlined">Nenhuma operação ROPA cadastrada.</Alert>
          ) : (
            <TableContainer component={Paper} variant="outlined">
              <Table size="small">
                <TableHead sx={{ backgroundColor: 'action.hover' }}>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 600 }}>Processo Canônico / Pastoral</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>Base Legal</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>Prazo de Guarda</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 600 }}>Ações</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {visiveis.map((op) => (
                    <TableRow
                      key={op.id}
                      hover
                      role="button"
                      tabIndex={0}
                      sx={{ cursor: 'pointer' }}
                      onClick={() => abrirEdicao(op)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          abrirEdicao(op);
                        }
                      }}
                    >
                      <TableCell sx={{ maxWidth: 260 }}>
                        <Typography variant="subtitle2" sx={{ fontSize: '0.85rem', fontWeight: 600 }}>
                          {op.processo}
                        </Typography>
                        <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                          {op.codigo} — {op.finalidade}
                        </Typography>
                      </TableCell>
                      <TableCell sx={{ fontSize: '0.8rem' }}>{op.baseLegal}</TableCell>
                      <TableCell sx={{ fontSize: '0.8rem' }}>{op.prazoGuarda}</TableCell>
                      <TableCell>
                        <Chip size="small" label={op.ativo ? 'Ativa' : 'Inativa'} color={op.ativo ? 'success' : 'default'} />
                      </TableCell>
                      <TableCell align="right" onClick={(e) => e.stopPropagation()}>
                        <TableActionMenu
                          actions={[
                            {
                              label: 'Visualizar / Editar',
                              icon: <EditIcon fontSize="small" color="primary" />,
                              onClick: () => abrirEdicao(op),
                            },
                          ]}
                        />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
                <SearchableTablePagination
                  colSpan={5}
                  count={operacoes.length}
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
          <DialogTitle>{editId ? 'Editar Operação ROPA' : 'Nova Operação ROPA'}</DialogTitle>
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
                      <TextField required fullWidth size="small" label="Processo" value={form.processo}
                        onChange={(e) => setForm({ ...form, processo: e.target.value })} />
                    </Grid>
                    <Grid size={{ xs: 12 }}>
                      <TextField required fullWidth multiline rows={2} size="small" label="Finalidade" value={form.finalidade}
                        onChange={(e) => setForm({ ...form, finalidade: e.target.value })} />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <TextField required fullWidth size="small" label="Base Legal" value={form.baseLegal}
                        onChange={(e) => setForm({ ...form, baseLegal: e.target.value })} />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <TextField required fullWidth size="small" label="Categorias de Titulares" value={form.categoriaTitulares}
                        onChange={(e) => setForm({ ...form, categoriaTitulares: e.target.value })} />
                    </Grid>
                    <Grid size={{ xs: 12 }}>
                      <TextField required fullWidth size="small" label="Categorias de Dados" value={form.categoriaDados}
                        onChange={(e) => setForm({ ...form, categoriaDados: e.target.value })} />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <TextField required fullWidth size="small" label="Compartilhamento" value={form.compartilhamento}
                        onChange={(e) => setForm({ ...form, compartilhamento: e.target.value })} />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <TextField required fullWidth size="small" label="Prazo de Guarda" value={form.prazoGuarda}
                        onChange={(e) => setForm({ ...form, prazoGuarda: e.target.value })} />
                    </Grid>
                    <Grid size={{ xs: 12 }}>
                      <TextField required fullWidth multiline rows={2} size="small" label="Medidas de Segurança" value={form.medidasSeguranca}
                        onChange={(e) => setForm({ ...form, medidasSeguranca: e.target.value })} />
                    </Grid>
                    <Grid size={{ xs: 12 }}>
                      <FormControlLabel
                        control={<Switch size="small" checked={form.ativo} onChange={(e) => setForm({ ...form, ativo: e.target.checked })} />}
                        label="Operação ativa no inventário"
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
