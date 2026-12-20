import React from 'react';
import {
  Alert,
  Box,
  Chip,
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
import SearchableTablePagination from '@/shared/presentation/components/SearchableTablePagination';
import StatusIcon from '@/shared/presentation/components/StatusIcon';
import TableActionMenu from '@/shared/presentation/components/TableActionMenu';
import { Usuario } from '@/contextos/iam/infrastructure/http/usuarios';
import { getUsuarioSituacaoMeta } from '@/shared/utils/statusMeta/situacaoStatus';

interface AprovacoesUsuariosTabelaProps {
  usersData: Usuario[];
  tabValue: number;
  isLoading: boolean;
  isError: boolean;
  podeAprovar: boolean;
  isPending: boolean;
  page: number;
  rowsPerPage: number;
  onPageChange: (newPage: number) => void;
  onRowsPerPageChange: (newSize: number) => void;
  onAprovar: (userId: string) => void;
}

/** Tabela paginada de homologação de cadastros de usuários. */
export const AprovacoesUsuariosTabela: React.FC<AprovacoesUsuariosTabelaProps> = ({
  usersData,
  tabValue,
  isLoading,
  isError,
  podeAprovar,
  isPending,
  page,
  rowsPerPage,
  onPageChange,
  onRowsPerPageChange,
  onAprovar,
}) => {
  if (isLoading) {
    return (
      <Box sx={{ p: 3 }}>
        <Skeleton variant="rounded" height={280} />
      </Box>
    );
  }
  if (isError) {
    return (
      <Box sx={{ p: 4 }}>
        <Alert severity="error">Não foi possível carregar os usuários.</Alert>
      </Box>
    );
  }

  const filteredUsers = usersData.filter((u) => (tabValue === 0 ? !u.enabled : u.enabled));
  if (filteredUsers.length === 0) {
    return (
      <Box sx={{ p: 8, textAlign: 'center' }}>
        <Typography variant="body1" color="textSecondary">
          {tabValue === 0
            ? 'Nenhum usuário pendente de aprovação.'
            : 'Nenhum usuário ativo encontrado.'}
        </Typography>
      </Box>
    );
  }

  return (
    <TableContainer>
      <Table>
        <TableHead sx={{ backgroundColor: 'action.hover' }}>
          <TableRow>
            <TableCell sx={{ fontWeight: 600 }}>Usuário</TableCell>
            <TableCell sx={{ fontWeight: 600 }}>Nome Completo</TableCell>
            <TableCell sx={{ fontWeight: 600 }}>Vínculo</TableCell>
            <TableCell sx={{ fontWeight: 600 }}>Situação</TableCell>
            <TableCell sx={{ fontWeight: 600 }} align="right">
              Ações
            </TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {filteredUsers
            .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
            .map((u) => {
              const situacao = getUsuarioSituacaoMeta(u.enabled);
              return (
                <TableRow key={u.id} hover>
                  <TableCell sx={{ fontWeight: 600 }}>{u.username}</TableCell>
                  <TableCell>{u.nome || '-'}</TableCell>
                  <TableCell>
                    {u.fielId ? (
                      <Chip label="Fiel" size="small" color="primary" variant="outlined" />
                    ) : (
                      <Typography variant="caption" color="text.secondary">
                        Geral
                      </Typography>
                    )}
                  </TableCell>
                  <TableCell>
                    <StatusIcon {...situacao} />
                  </TableCell>
                  <TableCell align="right">
                    {!u.enabled && podeAprovar ? (
                      <TableActionMenu
                        actions={[
                          {
                            label: 'Aprovar Usuário',
                            icon: <CheckCircleIcon color="success" />,
                            onClick: () => onAprovar(u.id),
                            disabled: isPending,
                          },
                        ]}
                      />
                    ) : null}
                  </TableCell>
                </TableRow>
              );
            })}
        </TableBody>
        <SearchableTablePagination
          colSpan={5}
          rowsPerPageOptions={[5, 10, 25]}
          count={filteredUsers.length}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={(_, newPage) => onPageChange(newPage)}
          onRowsPerPageChange={(e) => {
            onRowsPerPageChange(parseInt(e.target.value, 10));
          }}
          labelRowsPerPage="Linhas por página:"
          labelDisplayedRows={({ from, to, count }) =>
            `${from}–${to} de ${count !== -1 ? count : `mais de ${to}`}`
          }
        />
      </Table>
    </TableContainer>
  );
};
