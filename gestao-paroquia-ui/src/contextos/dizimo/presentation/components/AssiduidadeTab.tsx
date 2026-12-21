import { useState } from 'react';
import {
  Box,
  Card,
  CardActionArea,
  CardContent,
  Chip,
  Grid,
  LinearProgress,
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
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import GroupIcon from '@mui/icons-material/Group';
import HourglassEmptyIcon from '@mui/icons-material/HourglassEmpty';
import PaymentsIcon from '@mui/icons-material/Payments';
import VisibilityIcon from '@mui/icons-material/Visibility';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import EmptyState from '@/shared/presentation/components/EmptyState';
import SearchField from '@/shared/presentation/components/SearchField';
import SearchableSelect from '@/shared/presentation/components/SearchableSelect';
import SearchableTablePagination from '@/shared/presentation/components/SearchableTablePagination';
import StatusIcon from '@/shared/presentation/components/StatusIcon';
import TableActionMenu, { type TableAction } from '@/shared/presentation/components/TableActionMenu';
import { useAssiduidade } from '@/contextos/dizimo/presentation/hooks/useDizimo';
import type { DizimistaResumo } from '@/contextos/dizimo/domain/dizimo';
import { getSituacaoAssiduidadeMeta } from '@/shared/utils/statusMeta/dizimoStatus';
import { formatarMoeda } from '@/contextos/dizimo/presentation/utils/dizimoExport';

interface UnidadeOpcao {
  id: string;
  nome: string;
}

interface AssiduidadeTabProps {
  competencia: string;
  onCompetenciaChange: (value: string) => void;
  unidades: UnidadeOpcao[];
  canManage: boolean;
  onVisualizar: (dizimistaId: string) => void;
  onRegistrarDevolucao: (dizimistaId: string, competencia: string) => void;
}

type FiltroRapido = 'TODOS' | 'COM_DEVOLUCAO' | 'SEM_DEVOLUCAO' | 'ATENCAO';

/**
 * Painel visual de assiduidade mensal (CNBB Doc. 106): destaca com KPIs clicáveis os
 * dizimistas que ainda não registraram devolução na competência selecionada.
 */
export const AssiduidadeTab = ({
  competencia,
  onCompetenciaChange,
  unidades,
  canManage,
  onVisualizar,
  onRegistrarDevolucao,
}: AssiduidadeTabProps) => {
  const [unidadeId, setUnidadeId] = useState('');
  const [busca, setBusca] = useState('');
  const [filtroRapido, setFiltroRapido] = useState<FiltroRapido>('TODOS');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const { data, isLoading } = useAssiduidade({
    competencia,
    unidadeId: unidadeId || undefined,
    apenasSemDevolucao: filtroRapido === 'SEM_DEVOLUCAO',
    busca: busca.trim() || undefined,
  });

  const itensBase = data?.itens ?? [];
  const itensFiltrados = itensBase.filter((item) => {
    if (filtroRapido === 'COM_DEVOLUCAO') return item.devolveuNaCompetencia;
    if (filtroRapido === 'ATENCAO') return item.mesesConsecutivosSemDevolucao >= 3;
    return true;
  });
  const paginados = itensFiltrados.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

  const selecionarKpi = (filtro: FiltroRapido) => {
    setFiltroRapido((atual) => (atual === filtro ? 'TODOS' : filtro));
    setPage(0);
  };

  const montarAcoes = (item: DizimistaResumo): TableAction[] => {
    const acoes: TableAction[] = [
      { label: 'Visualizar', icon: <VisibilityIcon fontSize="small" color="primary" />, onClick: () => onVisualizar(item.id) },
    ];
    if (canManage && item.status === 'ATIVO') {
      acoes.push({
        label: 'Registrar devolução',
        icon: <PaymentsIcon fontSize="small" color="success" />,
        onClick: () => onRegistrarDevolucao(item.id, competencia),
      });
    }
    return acoes;
  };

  const mostrarValor = Boolean(data?.totalValorConfirmado != null);
  const colSpan = mostrarValor ? 7 : 6;

  return (
    <Stack spacing={3}>
      <Paper sx={{ p: 2 }}>
        <Grid container spacing={2} sx={{ alignItems: 'center' }}>
          <Grid size={{ xs: 12, sm: 3 }}>
            <TextField
              fullWidth
              size="small"
              type="month"
              label="Competência"
              value={competencia}
              slotProps={{ inputLabel: { shrink: true } }}
              onChange={(e) => {
                onCompetenciaChange(e.target.value);
                setPage(0);
              }}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 4 }}>
            <SearchableSelect
              label="Comunidade"
              value={unidadeId}
              onChange={(e) => {
                setUnidadeId(e.target.value);
                setPage(0);
              }}
            >
              <MenuItem value="">Todas as comunidades</MenuItem>
              {unidades.map((u) => (
                <MenuItem key={u.id} value={u.id}>{u.nome}</MenuItem>
              ))}
            </SearchableSelect>
          </Grid>
          <Grid size={{ xs: 12, sm: 5 }}>
            <SearchField
              value={busca}
              placeholder="Buscar por nome, código ou comunidade..."
              onChange={(v) => {
                setBusca(v);
                setPage(0);
              }}
              sx={{ maxWidth: '100%' }}
            />
          </Grid>
        </Grid>
      </Paper>

      <Grid container spacing={2}>
        {[
          { key: 'TODOS' as const, label: 'Dizimistas ativos', value: data?.totalAtivos ?? 0, color: 'primary.main', icon: <GroupIcon color="primary" /> },
          { key: 'COM_DEVOLUCAO' as const, label: 'Com devolução no mês', value: data?.totalComDevolucao ?? 0, color: 'success.main', icon: <CheckCircleIcon color="success" /> },
          { key: 'SEM_DEVOLUCAO' as const, label: 'Sem devolução no mês', value: data?.totalSemDevolucao ?? 0, color: 'warning.main', icon: <HourglassEmptyIcon color="warning" /> },
          { key: 'ATENCAO' as const, label: 'Atenção pastoral (3+ m)', value: data?.totalAtencaoPastoral ?? 0, color: 'info.main', icon: <WarningAmberIcon color="info" /> },
        ].map((kpi) => {
          const ativo = filtroRapido === kpi.key;
          return (
            <Grid key={kpi.key} size={{ xs: 12, sm: 6, md: 3 }}>
              <Card
                variant="outlined"
                sx={{
                  borderRadius: 2,
                  borderWidth: ativo ? 2 : 1,
                  borderColor: ativo ? kpi.color : 'divider',
                }}
              >
                <CardActionArea onClick={() => selecionarKpi(kpi.key)} aria-pressed={ativo}>
                  <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                    <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                      <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                        {kpi.label}
                      </Typography>
                      {kpi.icon}
                    </Stack>
                    {isLoading ? (
                      <Skeleton variant="text" width={64} height={36} />
                    ) : (
                      <Typography variant="h4" sx={{ fontWeight: 700, color: kpi.color }}>
                        {kpi.value}
                      </Typography>
                    )}
                  </CardContent>
                </CardActionArea>
              </Card>
            </Grid>
          );
        })}
      </Grid>

      <Paper sx={{ p: 2 }}>
        <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center', mb: 1, flexWrap: 'wrap', gap: 1 }}>
          <Typography variant="body2" sx={{ fontWeight: 600 }}>
            Cobertura da competência {competencia}: {(data?.percentualCobertura ?? 0).toFixed(1)}%
          </Typography>
          {mostrarValor && (
            <Typography variant="body2" color="text.secondary">
              Total confirmado no mês: <strong>{formatarMoeda(data?.totalValorConfirmado)}</strong>
            </Typography>
          )}
        </Stack>
        <LinearProgress
          variant="determinate"
          value={Math.min(100, Math.max(0, data?.percentualCobertura ?? 0))}
          color="success"
          sx={{ height: 10, borderRadius: 5 }}
        />
      </Paper>

      <TableContainer component={Paper}>
        <Table size="small">
          <TableHead>
            <TableRow sx={{ bgcolor: 'action.hover' }}>
              <TableCell>Código</TableCell>
              <TableCell>Dizimista</TableCell>
              <TableCell>Comunidade</TableCell>
              <TableCell>Competência</TableCell>
              <TableCell>Assiduidade</TableCell>
              {mostrarValor && <TableCell align="right">Compromisso ref.</TableCell>}
              <TableCell align="right">Ações</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {isLoading ? (
              Array.from({ length: 4 }).map((_, idx) => (
                <TableRow key={idx}>
                  <TableCell colSpan={colSpan}><Skeleton variant="text" height={28} /></TableCell>
                </TableRow>
              ))
            ) : paginados.length === 0 ? (
              <TableRow>
                <TableCell colSpan={colSpan}>
                  <EmptyState
                    icon={<CheckCircleIcon />}
                    title="Nenhum dizimista encontrado neste filtro"
                    description="Ajuste a competência, comunidade ou clique em outro indicador acima."
                  />
                </TableCell>
              </TableRow>
            ) : (
              paginados.map((item) => (
                <TableRow
                  key={item.id}
                  hover
                  role="button"
                  tabIndex={0}
                  sx={{ cursor: 'pointer' }}
                  onClick={() => onVisualizar(item.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onVisualizar(item.id);
                    }
                  }}
                >
                  <TableCell>{item.codigoDizimista}</TableCell>
                  <TableCell>
                    <Box>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>{item.nomeExibicao}</Typography>
                      {!item.devolveuNaCompetencia && item.mesesConsecutivosSemDevolucao > 0 && (
                        <Typography variant="caption" color="text.secondary">
                          {item.mesesConsecutivosSemDevolucao} {item.mesesConsecutivosSemDevolucao === 1 ? 'mês' : 'meses'} sem devolução
                        </Typography>
                      )}
                    </Box>
                  </TableCell>
                  <TableCell>{item.unidadeNome}</TableCell>
                  <TableCell>
                    <Chip
                      size="small"
                      label={item.devolveuNaCompetencia ? 'Confirmada no mês' : 'Sem devolução no mês'}
                      color={item.devolveuNaCompetencia ? 'success' : 'warning'}
                      variant={item.devolveuNaCompetencia ? 'filled' : 'outlined'}
                    />
                  </TableCell>
                  <TableCell>
                    <StatusIcon {...getSituacaoAssiduidadeMeta(item.situacaoAssiduidade)} />
                  </TableCell>
                  {mostrarValor && (
                    <TableCell align="right">{formatarMoeda(item.valorCompromisso)}</TableCell>
                  )}
                  <TableCell align="right" onClick={(e) => e.stopPropagation()}>
                    <TableActionMenu actions={montarAcoes(item)} />
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
          <SearchableTablePagination
            colSpan={colSpan}
            count={itensFiltrados.length}
            page={page}
            rowsPerPage={rowsPerPage}
            onPageChange={(_, p) => setPage(p)}
            onRowsPerPageChange={(e) => {
              setRowsPerPage(Number(e.target.value));
              setPage(0);
            }}
          />
        </Table>
      </TableContainer>
    </Stack>
  );
};
