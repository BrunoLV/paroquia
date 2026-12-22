import React, { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Alert,
  Box,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Paper,
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CloseIcon from '@mui/icons-material/Close';
import LockIcon from '@mui/icons-material/Lock';
import {
  getAnosParoquiais,
  updateAnoParoquialStatus,
} from '@/contextos/governanca/infrastructure/http/anosParoquiais';
import { useAuth } from '@/contextos/iam/presentation/auth/AuthContext';
import { canManageAnoParoquial } from '@/contextos/iam/presentation/auth/permissions';
import { AnoParoquialStatus } from '@/shared/domain/types/types';
import ActionButton from '@/shared/presentation/components/ActionButton';
import { DIALOG_CONTENT_SCROLL_SX } from '@/shared/presentation/theme/dialogStyles';
import SearchableTablePagination from '@/shared/presentation/components/SearchableTablePagination';
import StatusIcon from '@/shared/presentation/components/StatusIcon';
import TableActionMenu from '@/shared/presentation/components/TableActionMenu';
import { useNotification } from '@/shared/presentation/context/NotificationContext';
import { extractErrorMessage } from '@/shared/utils/errorUtils';
import { getAnoParoquialStatusMeta } from '@/shared/utils/statusMeta/anoParoquialStatus';

const formatDate = (dateStr: string | null) => {
  if (!dateStr) return '-';
  return new Date(dateStr).toLocaleString('pt-BR');
};

/** Aba de governança dos anos paroquiais (planejamento, fechamento e conclusão). */
export const AnoParoquialTab: React.FC = () => {
  const { user } = useAuth();
  const { showError, showSuccess } = useNotification();
  const queryClient = useQueryClient();
  const isAuthorizedAno = canManageAnoParoquial(user);

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [selectedYear, setSelectedYear] = useState<number | null>(null);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const { data: years = [], isLoading, isError } = useQuery({
    queryKey: ['anosParoquiais'],
    queryFn: getAnosParoquiais,
  });

  const updateAnoMutation = useMutation({
    mutationFn: ({ ano, status }: { ano: number; status: AnoParoquialStatus }) =>
      updateAnoParoquialStatus(ano, status),
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: ['anosParoquiais'] });
      setConfirmOpen(false);
      showSuccess(`Ano paroquial ${updated.ano} atualizado com sucesso!`);
    },
    onError: (err) => {
      showError(extractErrorMessage(err, 'Erro ao atualizar o status do ano paroquial.'));
    },
  });

  if (isLoading) {
    return (
      <Box sx={{ my: 4 }}>
        <Skeleton variant="text" width={260} height={32} sx={{ mb: 2 }} />
        {[1, 2, 3, 4].map((i) => (
          <Skeleton key={i} variant="rectangular" height={48} sx={{ mb: 1.5 }} />
        ))}
      </Box>
    );
  }
  if (isError) {
    return <Alert severity="error">Erro ao carregar os anos paroquiais.</Alert>;
  }

  return (
    <>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        <TableContainer component={Paper}>
          <Table>
            <TableHead sx={{ backgroundColor: 'action.hover' }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 600 }}>Ano</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Data de Fechamento</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Última Atualização</TableCell>
                {isAuthorizedAno && (
                  <TableCell align="right" sx={{ fontWeight: 600 }}>
                    Ações
                  </TableCell>
                )}
              </TableRow>
            </TableHead>
            <TableBody>
              {years.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).map((ano) => (
                <TableRow key={ano.ano} hover>
                  <TableCell sx={{ fontWeight: 500 }}>{ano.ano}</TableCell>
                  <TableCell>
                    <StatusIcon {...getAnoParoquialStatusMeta(ano.status)} />
                  </TableCell>
                  <TableCell>{formatDate(ano.dataFechamentoUtc)}</TableCell>
                  <TableCell>{formatDate(ano.updatedAt)}</TableCell>
                  {isAuthorizedAno && (
                    <TableCell align="right">
                      {ano.status === 'EM_PLANEJAMENTO' && (
                        <TableActionMenu
                          actions={[
                            {
                              label: 'Fechar Ano',
                              icon: <LockIcon color="warning" />,
                              onClick: () =>
                                updateAnoMutation.mutate({ ano: ano.ano, status: 'FECHADO' }),
                              disabled: updateAnoMutation.isPending,
                            },
                          ]}
                        />
                      )}
                      {ano.status === 'FECHADO' && (
                        <TableActionMenu
                          actions={[
                            {
                              label: 'Concluir Ano',
                              icon: <CheckCircleIcon color="success" />,
                              onClick: () => {
                                setSelectedYear(ano.ano);
                                setConfirmOpen(true);
                              },
                              disabled: updateAnoMutation.isPending,
                            },
                          ]}
                        />
                      )}
                      {ano.status === 'CONCLUIDO' && (
                        <Typography variant="body2" color="text.secondary">
                          Concluído
                        </Typography>
                      )}
                    </TableCell>
                  )}
                </TableRow>
              ))}
              {years.length === 0 && (
                <TableRow>
                  <TableCell
                    colSpan={isAuthorizedAno ? 5 : 4}
                    align="center"
                    sx={{ py: 3, color: 'text.secondary' }}
                  >
                    Nenhum ano paroquial registrado.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
            <SearchableTablePagination
              colSpan={isAuthorizedAno ? 5 : 4}
              rowsPerPageOptions={[5, 10, 25]}
              count={years.length}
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

      <Dialog open={confirmOpen} onClose={() => setConfirmOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Confirmar Conclusão do Ano Paroquial</DialogTitle>
        <DialogContent dividers sx={DIALOG_CONTENT_SCROLL_SX}>
          <DialogContentText>
            Tem certeza de que deseja concluir o ano paroquial {selectedYear}? Esta ação fechará
            definitivamente o período.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <ActionButton
            title="Cancelar"
            icon={<CloseIcon />}
            color="secondary"
            onClick={() => setConfirmOpen(false)}
          />
          <ActionButton
            title="Confirmar"
            icon={updateAnoMutation.isPending ? <CircularProgress size={20} /> : <CheckCircleIcon />}
            color="primary"
            onClick={() => {
              if (selectedYear !== null) {
                updateAnoMutation.mutate({ ano: selectedYear, status: 'CONCLUIDO' });
              }
            }}
            disabled={updateAnoMutation.isPending}
          />
        </DialogActions>
      </Dialog>
    </>
  );
};
