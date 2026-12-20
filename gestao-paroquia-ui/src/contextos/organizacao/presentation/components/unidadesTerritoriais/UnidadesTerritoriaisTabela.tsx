import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import VisibilityIcon from '@mui/icons-material/Visibility';
import {
  Paper,
  Skeleton,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import SearchableTablePagination from '@/shared/presentation/components/SearchableTablePagination';
import StatusIcon from '@/shared/presentation/components/StatusIcon';
import TableActionMenu from '@/shared/presentation/components/TableActionMenu';
import type { UnidadeTerritorial } from '@/shared/domain/types/types';
import {
  getAvcbStatusMeta,
  getPiaBatismalMeta,
  getSacrarioMeta,
  getUnidadeTerritorialTipoMeta,
} from '@/shared/utils/statusMeta/unidadeTerritorialStatus';

interface UnidadesTerritoriaisTabelaProps {
  unidades: UnidadeTerritorial[];
  totalCount: number;
  isLoading: boolean;
  podeGerenciar: boolean;
  page: number;
  rowsPerPage: number;
  onPageChange: (page: number) => void;
  onRowsPerPageChange: (rowsPerPage: number) => void;
  onVisualizar: (unidade: UnidadeTerritorial) => void;
  onEditar: (unidade: UnidadeTerritorial) => void;
  onExcluir: (unidade: UnidadeTerritorial) => void;
}

/** Tabela paginada de unidades territoriais (Matriz e Comunidades). */
export const UnidadesTerritoriaisTabela = ({
  unidades,
  totalCount,
  isLoading,
  podeGerenciar,
  page,
  rowsPerPage,
  onPageChange,
  onRowsPerPageChange,
  onVisualizar,
  onEditar,
  onExcluir,
}: UnidadesTerritoriaisTabelaProps) => (
  <TableContainer component={Paper}>
    <Table size="small">
      <TableHead sx={{ backgroundColor: 'action.hover' }}>
        <TableRow>
          <TableCell sx={{ fontWeight: 600 }}>Nome da Unidade</TableCell>
          <TableCell sx={{ fontWeight: 600 }}>Tipo</TableCell>
          <TableCell sx={{ fontWeight: 600 }}>Padroeiro / Festa</TableCell>
          <TableCell sx={{ fontWeight: 600 }}>Sacrário / Pia Batismal</TableCell>
          <TableCell sx={{ fontWeight: 600 }}>Segurança AVCB</TableCell>
          <TableCell sx={{ fontWeight: 600 }}>Cidade / UF</TableCell>
          <TableCell align="right" sx={{ fontWeight: 600 }}>Ações</TableCell>
        </TableRow>
      </TableHead>
      <TableBody>
        {isLoading ? (
          Array.from({ length: 4 }).map((_, idx) => (
            <TableRow key={idx}>
              <TableCell colSpan={7}>
                <Skeleton height={40} />
              </TableCell>
            </TableRow>
          ))
        ) : unidades.length === 0 ? (
          <TableRow>
            <TableCell colSpan={7} align="center" sx={{ py: 4 }}>
              <Typography color="text.secondary">
                Nenhuma unidade territorial encontrada.
              </Typography>
            </TableCell>
          </TableRow>
        ) : (
          unidades.map((u) => (
            <TableRow
              key={u.id}
              hover
              tabIndex={0}
              role="button"
              onClick={() => onVisualizar(u)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onVisualizar(u);
                }
              }}
              sx={{ cursor: 'pointer' }}
            >
              <TableCell>
                <Typography variant="body2" sx={{ fontWeight: 700 }}>
                  {u.nome}
                </Typography>
                {u.tipo === 'COMUNIDADE' && u.parentId && (
                  <Typography variant="caption" color="text.secondary">
                    Vinculada à Matriz
                  </Typography>
                )}
              </TableCell>
              <TableCell>
                <StatusIcon {...getUnidadeTerritorialTipoMeta(u.tipo)} />
              </TableCell>
              <TableCell>
                {u.padroeiro ? (
                  <>
                    <Typography variant="body2">{u.padroeiro}</Typography>
                    {u.dataFestaPadroeira && (
                      <Typography variant="caption" color="text.secondary">
                        Festa: {u.dataFestaPadroeira}
                      </Typography>
                    )}
                  </>
                ) : (
                  '-'
                )}
              </TableCell>
              <TableCell>
                {!u.possuiSacrario && !u.possuiPiaBatismal ? (
                  <Typography variant="body2" color="text.secondary">-</Typography>
                ) : (
                  <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
                    {u.possuiSacrario && <StatusIcon {...getSacrarioMeta(true)} />}
                    {u.possuiPiaBatismal && <StatusIcon {...getPiaBatismalMeta(true)} />}
                  </Stack>
                )}
              </TableCell>
              <TableCell>
                <StatusIcon {...getAvcbStatusMeta(u.avcbNumero, u.avcbValidade)} />
              </TableCell>
              <TableCell>
                {u.enderecoCidade ? `${u.enderecoCidade} - ${u.enderecoUf || ''}` : '-'}
              </TableCell>
              <TableCell align="right" onClick={(e) => e.stopPropagation()}>
                <TableActionMenu
                  actions={[
                    {
                      label: 'Visualizar detalhes',
                      icon: <VisibilityIcon fontSize="small" color="primary" />,
                      onClick: () => onVisualizar(u),
                    },
                    ...(podeGerenciar
                      ? [
                          {
                            label: 'Editar unidade',
                            icon: <EditIcon fontSize="small" color="primary" />,
                            onClick: () => onEditar(u),
                          },
                          {
                            label: 'Excluir unidade',
                            icon: <DeleteIcon fontSize="small" color="error" />,
                            onClick: () => onExcluir(u),
                          },
                        ]
                      : []),
                  ]}
                />
              </TableCell>
            </TableRow>
          ))
        )}
      </TableBody>
      <SearchableTablePagination
        colSpan={7}
        rowsPerPageOptions={[5, 10, 25]}
        count={totalCount}
        rowsPerPage={rowsPerPage}
        page={page}
        onPageChange={(_, newPage) => onPageChange(newPage)}
        onRowsPerPageChange={(e) => {
          onRowsPerPageChange(parseInt(e.target.value, 10));
          onPageChange(0);
        }}
        labelRowsPerPage="Linhas por página:"
        labelDisplayedRows={({ from, to, count }) =>
          `${from}–${to} de ${count !== -1 ? count : `mais de ${to}`}`
        }
      />
    </Table>
  </TableContainer>
);
