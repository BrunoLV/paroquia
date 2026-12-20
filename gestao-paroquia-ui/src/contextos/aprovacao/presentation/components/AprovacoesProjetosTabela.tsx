import React from 'react';
import {
  Alert,
  Box,
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import VisibilityIcon from '@mui/icons-material/Visibility';
import SearchableTablePagination from '@/shared/presentation/components/SearchableTablePagination';
import StatusIcon from '@/shared/presentation/components/StatusIcon';
import TableActionMenu from '@/shared/presentation/components/TableActionMenu';
import { ProjetoAprovacaoResponse } from '@/shared/domain/types/types';
import {
  getAprovacaoStatusMeta,
  getAprovacaoTipoMeta,
} from '@/shared/utils/statusMeta/aprovacaoStatus';
import { parsePayload } from './aprovacaoUtils';

interface AprovacoesProjetosTabelaProps {
  projectData?: ProjetoAprovacaoResponse[];
  projectsMap: Record<string, string>;
  isLoading: boolean;
  isError: boolean;
  page: number;
  rowsPerPage: number;
  onPageChange: (newPage: number) => void;
  onRowsPerPageChange: (newSize: number) => void;
  onSelecionar: (approval: ProjetoAprovacaoResponse) => void;
}

/** Tabela paginada da fila de aprovações de projetos pastorais. */
export const AprovacoesProjetosTabela: React.FC<AprovacoesProjetosTabelaProps> = ({
  projectData,
  projectsMap,
  isLoading,
  isError,
  page,
  rowsPerPage,
  onPageChange,
  onRowsPerPageChange,
  onSelecionar,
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
        <Alert severity="error">Não foi possível carregar as solicitações de projetos.</Alert>
      </Box>
    );
  }
  if (!projectData || projectData.length === 0) {
    return (
      <Box sx={{ p: 8, textAlign: 'center' }}>
        <Typography variant="body1" color="textSecondary">
          Nenhuma solicitação de projeto encontrada para o status selecionado.
        </Typography>
      </Box>
    );
  }

  return (
    <TableContainer>
      <Table>
        <TableHead sx={{ backgroundColor: 'action.hover' }}>
          <TableRow>
            <TableCell sx={{ fontWeight: 600 }}>Tipo</TableCell>
            <TableCell sx={{ fontWeight: 600 }}>Projeto / Detalhe</TableCell>
            <TableCell sx={{ fontWeight: 600 }}>Solicitante</TableCell>
            <TableCell sx={{ fontWeight: 600 }}>Data Criação</TableCell>
            <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
            <TableCell sx={{ fontWeight: 600 }} align="right">
              Ações
            </TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {projectData
            .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
            .map((approval) => (
              <TableRow
                key={approval.id}
                hover
                tabIndex={0}
                role="button"
                onClick={() => onSelecionar(approval)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelecionar(approval);
                  }
                }}
                sx={{ cursor: 'pointer' }}
              >
                <TableCell sx={{ fontWeight: 500 }}>
                  <StatusIcon {...getAprovacaoTipoMeta(approval.tipoSolicitacao)} />
                </TableCell>
                <TableCell>
                  {approval.tipoSolicitacao === 'CRIACAO' ? (
                    <Typography variant="body2" sx={{ fontWeight: 500 }}>
                      {parsePayload(approval.actionPayloadJson)?.nome || 'Novo Projeto'}
                    </Typography>
                  ) : (
                    <Typography variant="body2" color="error" sx={{ fontWeight: 500 }}>
                      {projectsMap[approval.projetoId || ''] || 'Projeto Solicitado'}
                    </Typography>
                  )}
                </TableCell>
                <TableCell>{approval.solicitanteId}</TableCell>
                <TableCell>{new Date(approval.criadoEmUtc).toLocaleString()}</TableCell>
                <TableCell>
                  <StatusIcon {...getAprovacaoStatusMeta(approval.status)} />
                </TableCell>
                <TableCell align="right" onClick={(e) => e.stopPropagation()}>
                  <TableActionMenu
                    actions={[
                      {
                        label: 'Visualizar detalhes',
                        icon: <VisibilityIcon fontSize="small" color="primary" />,
                        onClick: () => onSelecionar(approval),
                      },
                    ]}
                  />
                </TableCell>
              </TableRow>
            ))}
        </TableBody>
        <SearchableTablePagination
          colSpan={6}
          rowsPerPageOptions={[5, 10, 25]}
          count={projectData.length}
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
