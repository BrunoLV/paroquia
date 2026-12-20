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
import VisibilityIcon from '@mui/icons-material/Visibility';
import SearchableTablePagination from '@/shared/presentation/components/SearchableTablePagination';
import StatusIcon from '@/shared/presentation/components/StatusIcon';
import TableActionMenu from '@/shared/presentation/components/TableActionMenu';
import { AprovacaoResponse } from '@/shared/domain/types/types';
import {
  getAprovacaoDetalhe,
  getAprovacaoStatusMeta,
  getAprovacaoTipoMeta,
} from '@/shared/utils/statusMeta/aprovacaoStatus';

interface AprovacoesEventosTabelaProps {
  data?: { content: AprovacaoResponse[]; totalElements: number };
  isLoading: boolean;
  isError: boolean;
  page: number;
  size: number;
  onPageChange: (event: unknown, newPage: number) => void;
  onRowsPerPageChange: (event: { target: { value: string } }) => void;
  onSelecionar: (approval: AprovacaoResponse) => void;
}

/** Tabela paginada da fila de aprovações de eventos paroquiais. */
export const AprovacoesEventosTabela: React.FC<AprovacoesEventosTabelaProps> = ({
  data,
  isLoading,
  isError,
  page,
  size,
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
        <Alert severity="error">Não foi possível carregar as solicitações de aprovação.</Alert>
      </Box>
    );
  }
  if (!data || data.content.length === 0) {
    return (
      <Box sx={{ p: 8, textAlign: 'center' }}>
        <Typography variant="body1" color="textSecondary">
          Nenhuma solicitação de evento encontrada para o status selecionado.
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
            <TableCell sx={{ fontWeight: 600 }}>Evento / Detalhe</TableCell>
            <TableCell sx={{ fontWeight: 600 }}>Solicitante</TableCell>
            <TableCell sx={{ fontWeight: 600 }}>Data Criação</TableCell>
            <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
            <TableCell sx={{ fontWeight: 600 }} align="right">
              Ações
            </TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {data.content
            .filter((approval) => !approval.aprovacaoPaiId)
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
                  {approval.tipoSolicitacao === 'CANCELAMENTO' ? (
                    <Typography variant="body2" color="error" sx={{ fontWeight: 500 }}>
                      Cancelamento de Evento
                    </Typography>
                  ) : (
                    <Typography variant="body2" sx={{ fontWeight: 500 }}>
                      {getAprovacaoDetalhe(approval)}
                    </Typography>
                  )}
                  <Box sx={{ display: 'flex', gap: 0.5, mt: 0.5 }}>
                    {approval.conflitosJson && approval.conflitosJson !== '[]' && (
                      <Chip
                        label="Com Conflitos"
                        size="small"
                        color="warning"
                        sx={{ height: 20, fontSize: '0.7rem', fontWeight: 600 }}
                      />
                    )}
                    {Boolean(
                      approval.totalOcorrenciasFilhas && approval.totalOcorrenciasFilhas > 0,
                    ) && (
                      <Chip
                        label={`Série (${approval.totalOcorrenciasFilhas})`}
                        size="small"
                        color="info"
                        sx={{ height: 20, fontSize: '0.7rem', fontWeight: 600 }}
                      />
                    )}
                  </Box>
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
          count={data.totalElements}
          rowsPerPage={size}
          page={page}
          onPageChange={onPageChange}
          onRowsPerPageChange={onRowsPerPageChange}
          labelRowsPerPage="Linhas por página:"
          labelDisplayedRows={({ from, to, count }) =>
            `${from}–${to} de ${count !== -1 ? count : `mais de ${to}`}`
          }
        />
      </Table>
    </TableContainer>
  );
};
