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
  Typography,
} from '@mui/material';
import BlockIcon from '@mui/icons-material/Block';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CloseIcon from '@mui/icons-material/Close';
import EditIcon from '@mui/icons-material/Edit';
import LinkIcon from '@mui/icons-material/Link';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import SaveIcon from '@mui/icons-material/Save';
import { getFieis } from '@/contextos/fiel/infrastructure/http/fieis';
import {
  alternarStatusUsuario,
  approveUsuario,
  createUsuario,
  CreateUsuarioRequest,
  getUsuarios,
  updateUsuario,
  Usuario,
} from '@/contextos/iam/infrastructure/http/usuarios';
import { useAuth } from '@/contextos/iam/presentation/auth/AuthContext';
import {
  canApproveUsuario,
  canCreateUsuario,
  canEditOrInactivateUser,
} from '@/contextos/iam/presentation/auth/permissions';
import ActionButton from '@/shared/presentation/components/ActionButton';
import { FormattedEmail } from '@/shared/presentation/components/FormattedCell';
import Autocomplete from '@/shared/presentation/components/SearchableAutocomplete';
import SearchableSelect from '@/shared/presentation/components/SearchableSelect';
import SearchableTablePagination from '@/shared/presentation/components/SearchableTablePagination';
import StatusIcon from '@/shared/presentation/components/StatusIcon';
import TableActionMenu from '@/shared/presentation/components/TableActionMenu';
import { useNotification } from '@/shared/presentation/context/NotificationContext';
import { DIALOG_CONTENT_SCROLL_SX } from '@/shared/presentation/theme/dialogStyles';
import { extractErrorMessage } from '@/shared/utils/errorUtils';
import { getUsuarioSituacaoMeta } from '@/shared/utils/statusMeta/situacaoStatus';
import { UsuarioVinculosModal } from './UsuarioVinculosModal';

/** Aba de administração de usuários, cadastro vinculado a fiel, status e vínculos organizacionais. */
export const UsuariosConfigTab: React.FC = () => {
  const { user } = useAuth();
  const { showError, showSuccess } = useNotification();
  const queryClient = useQueryClient();

  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const [selectedUserForVinculos, setSelectedUserForVinculos] = useState<Usuario | null>(null);
  const [isVinculosModalOpen, setIsVinculosModalOpen] = useState(false);

  const [isAdminRegisterModalOpen, setIsAdminRegisterModalOpen] = useState(false);
  const [adminRegisterFielId, setAdminRegisterFielId] = useState('');
  const [adminRegisterUsername, setAdminRegisterUsername] = useState('');
  const [adminRegisterPassword, setAdminRegisterPassword] = useState('');

  const [isEditUserModalOpen, setIsEditUserModalOpen] = useState(false);
  const [selectedUserForEdit, setSelectedUserForEdit] = useState<Usuario | null>(null);
  const [editUsername, setEditUsername] = useState('');
  const [editUserEnabled, setEditUserEnabled] = useState(true);

  const [isConfirmStatusModalOpen, setIsConfirmStatusModalOpen] = useState(false);
  const [userForStatusToggle, setUserForStatusToggle] = useState<Usuario | null>(null);

  const { data: users = [], isLoading, isError } = useQuery({
    queryKey: ['users'],
    queryFn: getUsuarios,
  });

  const { data: fieisList = [], isLoading: isLoadingFieis } = useQuery({
    queryKey: ['fieis', 'list'],
    queryFn: () => getFieis(),
    enabled: isAdminRegisterModalOpen,
  });

  const registerUserMutation = useMutation({
    mutationFn: (request: CreateUsuarioRequest) => createUsuario(request),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      setIsAdminRegisterModalOpen(false);
      setAdminRegisterFielId('');
      setAdminRegisterUsername('');
      setAdminRegisterPassword('');
      showSuccess('Usuário cadastrado com sucesso!');
    },
    onError: (err) => showError(extractErrorMessage(err, 'Erro ao cadastrar usuário.')),
  });

  const updateUserMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: { username?: string; enabled?: boolean } }) =>
      updateUsuario(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      setIsEditUserModalOpen(false);
      setSelectedUserForEdit(null);
      showSuccess('Usuário atualizado com sucesso!');
    },
    onError: (err) => showError(extractErrorMessage(err, 'Erro ao atualizar dados do usuário.')),
  });

  const toggleStatusMutation = useMutation({
    mutationFn: ({ id, enabled }: { id: string; enabled: boolean }) =>
      alternarStatusUsuario(id, enabled),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      setIsConfirmStatusModalOpen(false);
      setUserForStatusToggle(null);
      showSuccess('Status do usuário alterado com sucesso!');
    },
    onError: (err) => showError(extractErrorMessage(err, 'Erro ao alterar status do usuário.')),
  });

  const approveUserMutation = useMutation({
    mutationFn: (userId: string) => approveUsuario(userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      queryClient.invalidateQueries({ queryKey: ['notificacoes'] });
      queryClient.invalidateQueries({ queryKey: ['aprovacoesPendentesCount'] });
      showSuccess('Usuário e vínculos aprovados com sucesso!');
    },
    onError: (err) => showError(extractErrorMessage(err, 'Erro ao aprovar usuário.')),
  });

  if (isLoading) {
    return (
      <Box sx={{ py: 4 }}>
        <Skeleton variant="text" width={260} height={32} sx={{ mb: 2 }} />
        {[1, 2, 3, 4].map((i) => (
          <Skeleton key={i} variant="rectangular" height={40} sx={{ mb: 1 }} />
        ))}
      </Box>
    );
  }
  if (isError) {
    return <Alert severity="error">Erro ao carregar os usuários.</Alert>;
  }

  return (
    <>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', mb: 1 }}>
          {user && canCreateUsuario(user) && (
            <ActionButton
              title="Cadastrar Usuário"
              icon={<PersonAddIcon />}
              color="primary"
              onClick={() => setIsAdminRegisterModalOpen(true)}
            />
          )}
        </Box>
        <TableContainer component={Paper}>
          <Table>
            <TableHead sx={{ backgroundColor: 'action.hover' }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 600 }}>Nome</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>E-mail / Username</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
                <TableCell align="right" sx={{ fontWeight: 600 }}>
                  Ações
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {users.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).map((u) => (
                <TableRow key={u.id} hover>
                  <TableCell sx={{ fontWeight: 500 }}>{u.nome || '-'}</TableCell>
                  <TableCell>
                    <FormattedEmail value={u.username} />
                  </TableCell>
                  <TableCell>
                    <StatusIcon {...getUsuarioSituacaoMeta(u.enabled)} />
                  </TableCell>
                  <TableCell align="right">
                    <TableActionMenu
                      actions={[
                        ...(user && canEditOrInactivateUser(user)
                          ? [
                              {
                                label: 'Editar',
                                icon: <EditIcon fontSize="small" color="primary" />,
                                onClick: () => {
                                  setSelectedUserForEdit(u);
                                  setEditUsername(u.username);
                                  setEditUserEnabled(u.enabled);
                                  setIsEditUserModalOpen(true);
                                },
                              },
                            ]
                          : []),
                        {
                          label: 'Gerenciar vínculos',
                          icon: <LinkIcon fontSize="small" color="primary" />,
                          onClick: () => {
                            setSelectedUserForVinculos(u);
                            setIsVinculosModalOpen(true);
                          },
                        },
                        ...(user && canEditOrInactivateUser(user)
                          ? [
                              {
                                label: u.enabled ? 'Inativar Usuário' : 'Ativar Usuário',
                                icon: u.enabled ? (
                                  <BlockIcon fontSize="small" color="error" />
                                ) : (
                                  <CheckCircleIcon fontSize="small" color="success" />
                                ),
                                onClick: () => {
                                  setUserForStatusToggle(u);
                                  setIsConfirmStatusModalOpen(true);
                                },
                              },
                            ]
                          : []),
                        ...(!u.enabled && canApproveUsuario(user)
                          ? [
                              {
                                label: 'Aprovar',
                                icon: <CheckCircleIcon fontSize="small" color="success" />,
                                onClick: () => approveUserMutation.mutate(u.id),
                                disabled: approveUserMutation.isPending,
                              },
                            ]
                          : []),
                      ]}
                    />
                  </TableCell>
                </TableRow>
              ))}
              {users.length === 0 && (
                <TableRow>
                  <TableCell colSpan={4} align="center" sx={{ py: 3, color: 'text.secondary' }}>
                    Nenhum usuário encontrado.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
            <SearchableTablePagination
              colSpan={4}
              rowsPerPageOptions={[5, 10, 25]}
              count={users.length}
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

      <Dialog
        open={isEditUserModalOpen}
        onClose={() => setIsEditUserModalOpen(false)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle>Editar Usuário</DialogTitle>
        <DialogContent dividers sx={DIALOG_CONTENT_SCROLL_SX}>
          <Card variant="outlined" sx={{ borderRadius: 2, p: 2, mt: 1 }}>
            <Stack spacing={2.5}>
              <Box>
                <Typography variant="caption" color="text.secondary">
                  Fiel Vinculado
                </Typography>
                <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                  {selectedUserForEdit?.nome || 'Não associado'}
                </Typography>
              </Box>
              <TextField
                label="E-mail / Username"
                size="small"
                fullWidth
                value={editUsername}
                onChange={(e) => setEditUsername(e.target.value)}
                required
              />
              <FormControl fullWidth size="small">
                <SearchableSelect
                  labelId="edit-user-status-label"
                  label="Status da Conta"
                  value={editUserEnabled ? 'true' : 'false'}
                  onChange={(e) => setEditUserEnabled(e.target.value === 'true')}
                >
                  <MenuItem value="true">Ativo</MenuItem>
                  <MenuItem value="false">Inativo</MenuItem>
                </SearchableSelect>
              </FormControl>
            </Stack>
          </Card>
        </DialogContent>
        <DialogActions>
          <ActionButton
            title="Cancelar"
            icon={<CloseIcon />}
            color="secondary"
            onClick={() => setIsEditUserModalOpen(false)}
          />
          <ActionButton
            title="Salvar Alterações"
            icon={
              updateUserMutation.isPending ? (
                <CircularProgress size={20} color="inherit" />
              ) : (
                <SaveIcon />
              )
            }
            color="primary"
            onClick={() => {
              if (!selectedUserForEdit) return;
              updateUserMutation.mutate({
                id: selectedUserForEdit.id,
                data: { username: editUsername.trim(), enabled: editUserEnabled },
              });
            }}
            disabled={!editUsername.trim() || updateUserMutation.isPending}
          />
        </DialogActions>
      </Dialog>

      <Dialog
        open={isConfirmStatusModalOpen}
        onClose={() => setIsConfirmStatusModalOpen(false)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle>
          {userForStatusToggle?.enabled ? 'Inativar Usuário' : 'Ativar Usuário'}
        </DialogTitle>
        <DialogContent dividers sx={DIALOG_CONTENT_SCROLL_SX}>
          <Typography variant="body2">
            Tem certeza de que deseja {userForStatusToggle?.enabled ? 'inativar' : 'ativar'} o
            acesso do usuário{' '}
            <strong>{userForStatusToggle?.nome || userForStatusToggle?.username}</strong>?
          </Typography>
        </DialogContent>
        <DialogActions>
          <ActionButton
            title="Cancelar"
            icon={<CloseIcon />}
            color="secondary"
            onClick={() => setIsConfirmStatusModalOpen(false)}
          />
          <ActionButton
            title={userForStatusToggle?.enabled ? 'Inativar' : 'Ativar'}
            icon={
              toggleStatusMutation.isPending ? (
                <CircularProgress size={20} color="inherit" />
              ) : userForStatusToggle?.enabled ? (
                <BlockIcon />
              ) : (
                <CheckCircleIcon />
              )
            }
            color={userForStatusToggle?.enabled ? 'error' : 'success'}
            onClick={() => {
              if (!userForStatusToggle) return;
              toggleStatusMutation.mutate({
                id: userForStatusToggle.id,
                enabled: !userForStatusToggle.enabled,
              });
            }}
            disabled={toggleStatusMutation.isPending}
          />
        </DialogActions>
      </Dialog>

      <UsuarioVinculosModal
        open={isVinculosModalOpen}
        usuario={selectedUserForVinculos}
        onClose={() => {
          setIsVinculosModalOpen(false);
          setSelectedUserForVinculos(null);
        }}
      />

      <Dialog
        open={isAdminRegisterModalOpen}
        onClose={() => setIsAdminRegisterModalOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Cadastrar Novo Usuário do Sistema</DialogTitle>
        <DialogContent dividers sx={DIALOG_CONTENT_SCROLL_SX}>
          <Card variant="outlined" sx={{ borderRadius: 2, p: 2, mt: 1 }}>
            <Stack spacing={2.5}>
              <Autocomplete
                size="small"
                fullWidth
                options={fieisList}
                loading={isLoadingFieis}
                getOptionLabel={(option) => {
                  const cpf = option.dadosIdentificacao?.cpfFormatado ?? option.cpf;
                  return cpf ? `${option.nome} (${cpf})` : option.nome || '';
                }}
                isOptionEqualToValue={(option, val) =>
                  (option.fielId ?? option.id) === (val.fielId ?? val.id)
                }
                value={
                  fieisList.find((f) => (f.fielId ?? f.id) === adminRegisterFielId) || null
                }
                onChange={(_, newValue) => {
                  const fid = newValue ? newValue.fielId ?? newValue.id : '';
                  setAdminRegisterFielId(fid);
                  const email = newValue?.contato?.email ?? newValue?.email;
                  if (email) setAdminRegisterUsername(email);
                }}
                noOptionsText="Nenhum fiel encontrado"
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="Vincular a Fiel Cadastrado"
                    size="small"
                    required
                    placeholder="Pesquise o fiel por nome ou CPF..."
                    slotProps={{
                      ...params.slotProps,
                      htmlInput: {
                        ...params.slotProps.htmlInput,
                        'data-testid': 'admin-reg-fiel-autocomplete',
                      },
                    }}
                  />
                )}
              />
              <TextField
                label="E-mail / Username"
                type="email"
                fullWidth
                size="small"
                required
                value={adminRegisterUsername}
                onChange={(e) => setAdminRegisterUsername(e.target.value)}
              />
              <TextField
                label="Senha de Acesso"
                type="password"
                fullWidth
                size="small"
                required
                value={adminRegisterPassword}
                onChange={(e) => setAdminRegisterPassword(e.target.value)}
              />
            </Stack>
          </Card>
        </DialogContent>
        <DialogActions>
          <ActionButton
            title="Cancelar"
            icon={<CloseIcon />}
            color="secondary"
            onClick={() => setIsAdminRegisterModalOpen(false)}
          />
          <ActionButton
            title="Cadastrar"
            icon={
              registerUserMutation.isPending ? (
                <CircularProgress size={20} />
              ) : (
                <PersonAddIcon />
              )
            }
            color="primary"
            onClick={() => {
              if (
                !adminRegisterFielId ||
                !adminRegisterUsername.trim() ||
                !adminRegisterPassword
              ) {
                showError('Selecione o fiel e preencha o e-mail e a senha.');
                return;
              }
              registerUserMutation.mutate({
                username: adminRegisterUsername.trim(),
                password: adminRegisterPassword,
                fielId: adminRegisterFielId,
              });
            }}
            disabled={
              !adminRegisterFielId ||
              !adminRegisterUsername.trim() ||
              !adminRegisterPassword ||
              registerUserMutation.isPending
            }
          />
        </DialogActions>
      </Dialog>
    </>
  );
};
