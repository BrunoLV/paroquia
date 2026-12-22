import React, { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Alert,
  Box,
  Card,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  MenuItem,
  Paper,
  Skeleton,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import GroupAddIcon from '@mui/icons-material/GroupAdd';
import GroupsIcon from '@mui/icons-material/Groups';
import SaveIcon from '@mui/icons-material/Save';
import {
  createPastoralOficial,
  deletePastoralOficial,
  getPastoraisOficiais,
  updatePastoralOficial,
} from '@/contextos/organizacao/infrastructure/http/pastoraisOficiais';
import {
  AMBITO_ORGANISMO_LABELS,
  AmbitoOrganismo,
  PastoralMovimentoOficial,
} from '@/shared/domain/types/types';
import ActionButton from '@/shared/presentation/components/ActionButton';
import ConfirmDialog from '@/shared/presentation/components/ConfirmDialog';
import EmptyState from '@/shared/presentation/components/EmptyState';
import SearchableSelect from '@/shared/presentation/components/SearchableSelect';
import SearchableTablePagination from '@/shared/presentation/components/SearchableTablePagination';
import TableActionMenu from '@/shared/presentation/components/TableActionMenu';
import { useNotification } from '@/shared/presentation/context/NotificationContext';
import { DIALOG_CONTENT_SCROLL_SX } from '@/shared/presentation/theme/dialogStyles';
import { extractErrorMessage } from '@/shared/utils/errorUtils';

/** Aba de gestão do catálogo oficial de pastorais orgânicas e movimentos apostólicos (Cânn. 299 e 304). */
export const CatalogoOficialTab: React.FC = () => {
  const { showError, showSuccess } = useNotification();
  const queryClient = useQueryClient();

  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedPO, setSelectedPO] = useState<PastoralMovimentoOficial | null>(null);
  const [poNome, setPoNome] = useState('');
  const [poTipo, setPoTipo] = useState<'PASTORAL' | 'MOVIMENTO'>('PASTORAL');
  const [poAmbito, setPoAmbito] = useState<AmbitoOrganismo | ''>('');
  const [poEstatutoAutoridade, setPoEstatutoAutoridade] = useState('');
  const [poEstatutoData, setPoEstatutoData] = useState('');
  const [poEstatutoReferencia, setPoEstatutoReferencia] = useState('');
  const [poErrors, setPoErrors] = useState<{ nome?: string; estatuto?: string }>({});
  const [pendingDeletePO, setPendingDeletePO] = useState<PastoralMovimentoOficial | null>(null);

  const { data: pastoraisOficiais = [], isLoading, isError } = useQuery({
    queryKey: ['pastoraisOficiais'],
    queryFn: getPastoraisOficiais,
  });

  const createPOMutation = useMutation({
    mutationFn: createPastoralOficial,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pastoraisOficiais'] });
      setModalOpen(false);
      showSuccess('Tipo oficial cadastrado com sucesso!');
    },
    onError: (err) => showError(extractErrorMessage(err, 'Erro ao cadastrar tipo oficial.')),
  });

  const updatePOMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Omit<PastoralMovimentoOficial, 'id'> }) =>
      updatePastoralOficial(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pastoraisOficiais'] });
      setModalOpen(false);
      showSuccess('Tipo oficial atualizado com sucesso!');
    },
    onError: (err) => showError(extractErrorMessage(err, 'Erro ao atualizar tipo oficial.')),
  });

  const deletePOMutation = useMutation({
    mutationFn: deletePastoralOficial,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pastoraisOficiais'] });
      setPendingDeletePO(null);
      showSuccess('Tipo oficial excluído com sucesso!');
    },
    onError: (err) => showError(extractErrorMessage(err, 'Erro ao excluir tipo oficial.')),
  });

  const handleCreatePO = () => {
    setSelectedPO(null);
    setPoNome('');
    setPoTipo('PASTORAL');
    setPoAmbito('');
    setPoEstatutoAutoridade('');
    setPoEstatutoData('');
    setPoEstatutoReferencia('');
    setPoErrors({});
    setModalOpen(true);
  };

  const handleEditPO = (po: PastoralMovimentoOficial) => {
    setSelectedPO(po);
    setPoNome(po.nome);
    setPoTipo(po.tipo);
    setPoAmbito(po.ambito ?? '');
    setPoEstatutoAutoridade(po.estatutoAutoridade ?? '');
    setPoEstatutoData(po.estatutoData ?? '');
    setPoEstatutoReferencia(po.estatutoReferencia ?? '');
    setPoErrors({});
    setModalOpen(true);
  };

  const handleSavePO = () => {
    const errors: { nome?: string; estatuto?: string } = {};
    if (!poNome.trim()) errors.nome = 'Nome é obrigatório.';
    if (poEstatutoAutoridade.trim() && !poEstatutoData) {
      errors.estatuto = 'Informe a data do reconhecimento do estatuto.';
    }
    if (Object.keys(errors).length > 0) {
      setPoErrors(errors);
      return;
    }
    const payload = {
      nome: poNome.trim(),
      tipo: poTipo,
      ambito: poAmbito || null,
      estatutoAutoridade: poTipo === 'MOVIMENTO' ? poEstatutoAutoridade.trim() || null : null,
      estatutoData: poTipo === 'MOVIMENTO' ? poEstatutoData || null : null,
      estatutoReferencia: poTipo === 'MOVIMENTO' ? poEstatutoReferencia.trim() || null : null,
    };
    if (selectedPO) {
      updatePOMutation.mutate({ id: selectedPO.id, data: payload });
    } else {
      createPOMutation.mutate(payload);
    }
  };

  if (isLoading) {
    return (
      <Box sx={{ py: 4 }}>
        <Skeleton variant="text" width={260} height={32} sx={{ mb: 2 }} />
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} variant="rectangular" height={40} sx={{ mb: 1 }} />
        ))}
      </Box>
    );
  }
  if (isError) {
    return (
      <Alert severity="error">
        Erro ao carregar o catálogo de pastorais e movimentos oficiais.
      </Alert>
    );
  }

  return (
    <>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', mb: 1 }}>
          <ActionButton
            title="Novo Tipo"
            icon={<GroupAddIcon />}
            color="primary"
            onClick={handleCreatePO}
          />
        </Box>
        <TableContainer component={Paper}>
          <Table>
            <TableHead sx={{ backgroundColor: 'action.hover' }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 600 }}>Nome</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Tipo</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Estatuto</TableCell>
                <TableCell align="right" sx={{ fontWeight: 600 }}>
                  Ações
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {pastoraisOficiais
                .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                .map((po) => (
                  <TableRow key={po.id} hover>
                    <TableCell sx={{ fontWeight: 500 }}>{po.nome}</TableCell>
                    <TableCell>
                      {po.tipo === 'PASTORAL' ? 'Pastoral Orgânica' : 'Movimento Apostólico'}
                    </TableCell>
                    <TableCell>
                      {po.estatutoReconhecido
                        ? `Reconhecido (${po.estatutoAutoridade})`
                        : po.tipo === 'MOVIMENTO'
                          ? 'Pendente de reconhecimento'
                          : '—'}
                    </TableCell>
                    <TableCell align="right">
                      <TableActionMenu
                        actions={[
                          {
                            label: 'Editar',
                            icon: <EditIcon fontSize="small" color="primary" />,
                            onClick: () => handleEditPO(po),
                          },
                          {
                            label: 'Excluir',
                            icon: <DeleteIcon fontSize="small" color="error" />,
                            onClick: () => setPendingDeletePO(po),
                            disabled: deletePOMutation.isPending,
                          },
                        ]}
                      />
                    </TableCell>
                  </TableRow>
                ))}
              {pastoraisOficiais.length === 0 && (
                <TableRow>
                  <TableCell colSpan={4} align="center" sx={{ py: 0 }}>
                    <EmptyState
                      icon={<GroupsIcon />}
                      title="Nenhum tipo cadastrado."
                      description="Cadastre pastorais orgânicas ou movimentos apostólicos oficiais."
                    />
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
            <SearchableTablePagination
              colSpan={4}
              rowsPerPageOptions={[5, 10, 25]}
              count={pastoraisOficiais.length}
              rowsPerPage={rowsPerPage}
              page={page}
              onPageChange={(_, newPage) => setPage(newPage)}
              onRowsPerPageChange={(e) => {
                setRowsPerPage(parseInt(e.target.value, 10));
                setPage(0);
              }}
              labelRowsPerPage="Linhas por página:"
              labelDisplayedRows={({ from, to, count }) =>
                `${from}–${to} de ${count !== -1 ? count : `mais de ${to}`}`
              }
            />
          </Table>
        </TableContainer>
      </Box>

      <Dialog open={modalOpen} onClose={() => setModalOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>{selectedPO ? 'Editar Tipo Oficial' : 'Novo Tipo Oficial'}</DialogTitle>
        <DialogContent dividers sx={DIALOG_CONTENT_SCROLL_SX}>
          <Stack spacing={2.5}>
            <Card variant="outlined" sx={{ borderRadius: 2, p: 2 }}>
              <Stack spacing={2.5}>
                <TextField
                  label="Nome do Tipo Oficial"
                  fullWidth
                  size="small"
                  required
                  value={poNome}
                  onChange={(e) => setPoNome(e.target.value)}
                  error={!!poErrors.nome}
                  helperText={poErrors.nome}
                />
                <FormControl fullWidth size="small">
                  <SearchableSelect
                    labelId="po-tipo-label"
                    value={poTipo}
                    label="Tipo"
                    onChange={(e) => setPoTipo(e.target.value as 'PASTORAL' | 'MOVIMENTO')}
                  >
                    <MenuItem value="PASTORAL">Pastoral Orgânica</MenuItem>
                    <MenuItem value="MOVIMENTO">Movimento Apostólico</MenuItem>
                  </SearchableSelect>
                </FormControl>
                <FormControl fullWidth size="small">
                  <SearchableSelect
                    labelId="po-ambito-label"
                    value={poAmbito}
                    label="Âmbito"
                    onChange={(e) => setPoAmbito(e.target.value as AmbitoOrganismo | '')}
                  >
                    <MenuItem value="">
                      <em>Não informado</em>
                    </MenuItem>
                    {Object.entries(AMBITO_ORGANISMO_LABELS).map(([valor, rotulo]) => (
                      <MenuItem key={valor} value={valor}>
                        {rotulo}
                      </MenuItem>
                    ))}
                  </SearchableSelect>
                </FormControl>
                {poTipo === 'MOVIMENTO' && (
                  <>
                    <TextField
                      label="Autoridade que reconheceu o estatuto"
                      fullWidth
                      size="small"
                      value={poEstatutoAutoridade}
                      onChange={(e) => setPoEstatutoAutoridade(e.target.value)}
                      helperText="Movimento só pode ser instanciado com estatuto reconhecido (Cân. 299 e 304)."
                    />
                    <TextField
                      label="Data do reconhecimento"
                      type="date"
                      fullWidth
                      size="small"
                      value={poEstatutoData}
                      onChange={(e) => setPoEstatutoData(e.target.value)}
                      error={!!poErrors.estatuto}
                      helperText={poErrors.estatuto}
                      slotProps={{ inputLabel: { shrink: true } }}
                    />
                    <TextField
                      label="Decreto / documento de referência"
                      fullWidth
                      size="small"
                      value={poEstatutoReferencia}
                      onChange={(e) => setPoEstatutoReferencia(e.target.value)}
                    />
                  </>
                )}
              </Stack>
            </Card>
          </Stack>
        </DialogContent>
        <DialogActions>
          <ActionButton
            title="Cancelar"
            icon={<CloseIcon />}
            color="secondary"
            onClick={() => setModalOpen(false)}
          />
          <ActionButton
            title="Salvar"
            icon={
              createPOMutation.isPending || updatePOMutation.isPending ? (
                <CircularProgress size={20} />
              ) : (
                <SaveIcon />
              )
            }
            color="primary"
            onClick={handleSavePO}
            disabled={createPOMutation.isPending || updatePOMutation.isPending}
          />
        </DialogActions>
      </Dialog>

      <ConfirmDialog
        open={Boolean(pendingDeletePO)}
        title="Excluir tipo oficial"
        description={`Tem certeza de que deseja excluir "${pendingDeletePO?.nome ?? ''}"?`}
        confirmLabel="Excluir"
        isPending={deletePOMutation.isPending}
        onClose={() => setPendingDeletePO(null)}
        onConfirm={() => {
          if (pendingDeletePO) deletePOMutation.mutate(pendingDeletePO.id);
        }}
      />
    </>
  );
};
