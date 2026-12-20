import React, { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Box,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  MenuItem,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import DeleteIcon from '@mui/icons-material/Delete';
import LinkIcon from '@mui/icons-material/Link';
import {
  adicionarVinculo,
  AdicionarVinculoRequest,
  getVinculos,
  removerVinculo,
  Usuario,
} from '@/contextos/iam/infrastructure/http/usuarios';
import { getOrganizacoes } from '@/contextos/organizacao/infrastructure/http/organizacoes';
import { PAPEL_ECLESIAL_LABELS } from '@/shared/domain/types/types';
import ActionButton from '@/shared/presentation/components/ActionButton';
import SearchableSelect from '@/shared/presentation/components/SearchableSelect';
import TableActionMenu from '@/shared/presentation/components/TableActionMenu';
import { useNotification } from '@/shared/presentation/context/NotificationContext';
import { DIALOG_CONTENT_SCROLL_SX } from '@/shared/presentation/theme/dialogStyles';
import { extractErrorMessage } from '@/shared/utils/errorUtils';

interface UsuarioVinculosModalProps {
  open: boolean;
  usuario: Usuario | null;
  onClose: () => void;
}

/** Modal de gestão de vínculos organizacionais e papéis de um usuário. */
export const UsuarioVinculosModal: React.FC<UsuarioVinculosModalProps> = ({
  open,
  usuario,
  onClose,
}) => {
  const { showError, showSuccess } = useNotification();
  const queryClient = useQueryClient();

  const [newVinculoOrgId, setNewVinculoOrgId] = useState('');
  const [newVinculoPapel, setNewVinculoPapel] = useState('');
  const [newVinculoChurchId, setNewVinculoChurchId] = useState('');

  const { data: vinculos = [], isLoading } = useQuery({
    queryKey: ['userVinculos', usuario?.id],
    queryFn: () => getVinculos(usuario!.id),
    enabled: !!usuario && open,
  });

  const { data: orgs = [] } = useQuery({
    queryKey: ['organizacoes'],
    queryFn: getOrganizacoes,
    enabled: open,
  });

  const addVinculoMutation = useMutation({
    mutationFn: (request: AdicionarVinculoRequest) => adicionarVinculo(usuario!.id, request),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userVinculos', usuario?.id] });
      setNewVinculoOrgId('');
      setNewVinculoPapel('');
      setNewVinculoChurchId('');
      showSuccess('Vínculo adicionado com sucesso!');
    },
    onError: (err) => showError(extractErrorMessage(err, 'Erro ao adicionar vínculo.')),
  });

  const removeVinculoMutation = useMutation({
    mutationFn: (vinculoId: string) => removerVinculo(usuario!.id, vinculoId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userVinculos', usuario?.id] });
      showSuccess('Vínculo removido com sucesso!');
    },
    onError: (err) => showError(extractErrorMessage(err, 'Erro ao remover vínculo.')),
  });

  const handleClose = () => {
    setNewVinculoOrgId('');
    setNewVinculoPapel('');
    setNewVinculoChurchId('');
    onClose();
  };

  const selectedOrgObj = orgs.find((o) => o.id === newVinculoOrgId);
  const exigeIgreja =
    selectedOrgObj && (selectedOrgObj.tipo === 'PASTORAL' || selectedOrgObj.tipo === 'MOVIMENTO');

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth>
      <DialogTitle>
        Vínculos com Pastorais e Movimentos: {usuario?.nome || usuario?.username}
      </DialogTitle>
      <DialogContent dividers sx={DIALOG_CONTENT_SCROLL_SX}>
        {isLoading ? (
          <Box sx={{ py: 3, display: 'flex', justifyContent: 'center' }}>
            <CircularProgress size={24} />
          </Box>
        ) : (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3, pt: 1 }}>
            <TableContainer component={Paper} variant="outlined">
              <Table size="small">
                <TableHead sx={{ backgroundColor: 'action.hover' }}>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 600 }}>Organização</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>Tipo</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>Papel</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>Igreja de Atuação</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 600 }}>
                      Ações
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {vinculos.map((v) => (
                    <TableRow key={v.id}>
                      <TableCell>{v.organizacaoNome || 'Organização'}</TableCell>
                      <TableCell>{v.tipoOrganizacao}</TableCell>
                      <TableCell>{PAPEL_ECLESIAL_LABELS[v.papel] || v.papel}</TableCell>
                      <TableCell>{v.igrejaVinculoNome || '-'}</TableCell>
                      <TableCell>
                        <Typography
                          variant="caption"
                          color={v.ativo ? 'success.main' : 'warning.main'}
                          sx={{ fontWeight: 600 }}
                        >
                          {v.ativo ? 'Ativo' : 'Pendente de Aprovação'}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <TableActionMenu
                          actions={[
                            {
                              label: 'Remover Vínculo',
                              icon: <DeleteIcon fontSize="small" color="error" />,
                              onClick: () => removeVinculoMutation.mutate(v.id),
                              disabled: removeVinculoMutation.isPending,
                            },
                          ]}
                        />
                      </TableCell>
                    </TableRow>
                  ))}
                  {vinculos.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={6} align="center" sx={{ py: 2, color: 'text.secondary' }}>
                        Nenhum vínculo organizacional associado.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>

            <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
              Adicionar Novo Vínculo
            </Typography>
            <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'center' }}>
              <FormControl sx={{ minWidth: 200 }} size="small">
                <SearchableSelect
                  labelId="add-vinculo-org-label"
                  value={newVinculoOrgId}
                  label="Organização"
                  onChange={(e) => {
                    setNewVinculoOrgId(e.target.value);
                    setNewVinculoChurchId('');
                  }}
                >
                  {orgs
                    .filter((o) => o.ativo && o.tipo !== 'MATRIZ' && o.tipo !== 'COMUNIDADE')
                    .map((o) => (
                      <MenuItem key={o.id} value={o.id}>
                        {o.nome}
                      </MenuItem>
                    ))}
                </SearchableSelect>
              </FormControl>

              <FormControl sx={{ minWidth: 200 }} size="small">
                <SearchableSelect
                  labelId="add-vinculo-role-label"
                  value={newVinculoPapel}
                  label="Papel"
                  onChange={(e) => setNewVinculoPapel(e.target.value)}
                >
                  <MenuItem value="COORDENADOR">Coordenador de Grupo/Pastoral</MenuItem>
                  <MenuItem value="SECRETARIO_GRUPO">Secretário de Grupo/Pastoral</MenuItem>
                  <MenuItem value="MEMBRO_ATIVO">Membro Ativo</MenuItem>
                  <MenuItem value="VOLUNTARIO">Voluntário</MenuItem>
                  <MenuItem value="SECRETARIO_CONSELHO">Secretário de Conselho</MenuItem>
                  <MenuItem value="MEMBRO_CONSELHO_PASTORAL">
                    Membro do Conselho Pastoral (CPP/CPC)
                  </MenuItem>
                  <MenuItem value="MEMBRO_CONSELHO_ECONOMICO">
                    Membro do Conselho Econômico (CAE)
                  </MenuItem>
                </SearchableSelect>
              </FormControl>

              {exigeIgreja && (
                <FormControl sx={{ minWidth: 200 }} size="small">
                  <SearchableSelect
                    labelId="add-vinculo-church-label"
                    value={newVinculoChurchId}
                    label="Igreja de Atuação"
                    onChange={(e) => setNewVinculoChurchId(e.target.value)}
                    inputProps={{ 'data-testid': 'add-vinculo-church-select' }}
                  >
                    {orgs
                      .filter((o) => o.ativo && (o.tipo === 'MATRIZ' || o.tipo === 'COMUNIDADE'))
                      .map((o) => (
                        <MenuItem key={o.id} value={o.id}>
                          {o.nome}
                        </MenuItem>
                      ))}
                  </SearchableSelect>
                </FormControl>
              )}

              <ActionButton
                title="Adicionar Vínculo"
                icon={addVinculoMutation.isPending ? <CircularProgress size={20} /> : <LinkIcon />}
                color="primary"
                onClick={() => {
                  if (!selectedOrgObj) return;
                  if (exigeIgreja && !newVinculoChurchId) {
                    showError('A igreja de atuação é obrigatória para pastorais e movimentos');
                    return;
                  }
                  addVinculoMutation.mutate({
                    organizacaoId: newVinculoOrgId,
                    tipo: selectedOrgObj.tipo,
                    papel: newVinculoPapel,
                    igrejaVinculoId: exigeIgreja ? newVinculoChurchId : undefined,
                  });
                }}
                disabled={!newVinculoOrgId || !newVinculoPapel || addVinculoMutation.isPending}
              />
            </Box>
          </Box>
        )}
      </DialogContent>
      <DialogActions>
        <ActionButton
          title="Fechar"
          icon={<CloseIcon />}
          color="secondary"
          onClick={handleClose}
        />
      </DialogActions>
    </Dialog>
  );
};
