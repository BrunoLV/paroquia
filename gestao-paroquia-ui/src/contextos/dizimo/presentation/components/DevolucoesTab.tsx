import { useState } from 'react';
import {
  Grid,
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
import AddIcon from '@mui/icons-material/Add';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
import UndoIcon from '@mui/icons-material/Undo';
import ActionButton from '@/shared/presentation/components/ActionButton';
import EmptyState from '@/shared/presentation/components/EmptyState';
import SearchableSelect from '@/shared/presentation/components/SearchableSelect';
import SearchableTablePagination from '@/shared/presentation/components/SearchableTablePagination';
import StatusIcon from '@/shared/presentation/components/StatusIcon';
import TableActionMenu, { type TableAction } from '@/shared/presentation/components/TableActionMenu';
import { useDevolucoes } from '@/contextos/dizimo/presentation/hooks/useDizimo';
import type { DevolucaoDizimo, MeioDevolucao, StatusDevolucao } from '@/contextos/dizimo/domain/dizimo';
import {
  getStatusDevolucaoMeta,
  MEIO_DEVOLUCAO_LABELS,
  TIPO_DEVOLUCAO_LABELS,
} from '@/shared/utils/statusMeta/dizimoStatus';
import { formatarMoeda } from '@/contextos/dizimo/presentation/utils/dizimoExport';

interface UnidadeOpcao {
  id: string;
  nome: string;
}

interface DevolucoesTabProps {
  competencia: string;
  onCompetenciaChange: (value: string) => void;
  unidades: UnidadeOpcao[];
  canManage: boolean;
  onRegistrar: () => void;
  onVerRecibo: (devolucao: DevolucaoDizimo) => void;
  onEstornar: (devolucao: DevolucaoDizimo) => void;
}

const MEIOS = Object.entries(MEIO_DEVOLUCAO_LABELS) as [MeioDevolucao, string][];

/** Lançamentos imutáveis de devoluções de dízimo com comprovante e estorno formal auditado (Cân. 1284). */
export const DevolucoesTab = ({
  competencia,
  onCompetenciaChange,
  unidades,
  canManage,
  onRegistrar,
  onVerRecibo,
  onEstornar,
}: DevolucoesTabProps) => {
  const [unidadeId, setUnidadeId] = useState('');
  const [meioPagamento, setMeioPagamento] = useState<MeioDevolucao | ''>('');
  const [status, setStatus] = useState<StatusDevolucao | ''>('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const { data: devolucoes = [], isLoading } = useDevolucoes({
    competencia: competencia || undefined,
    unidadeId: unidadeId || undefined,
    meioPagamento: meioPagamento || undefined,
    status: status || undefined,
  });

  const mostrarValor = devolucoes.some((d) => d.valor != null);
  const colSpan = mostrarValor ? 8 : 7;
  const paginadas = devolucoes.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

  const montarAcoes = (d: DevolucaoDizimo): TableAction[] => {
    const acoes: TableAction[] = [
      { label: 'Comprovante', icon: <ReceiptLongIcon fontSize="small" color="primary" />, onClick: () => onVerRecibo(d) },
    ];
    if (d.status === 'CONFIRMADA' && d.podeEstornar) {
      acoes.push({
        label: 'Estornar',
        icon: <UndoIcon fontSize="small" color="error" />,
        onClick: () => onEstornar(d),
      });
    }
    return acoes;
  };

  return (
    <Stack spacing={3}>
      <Paper sx={{ p: 2 }}>
        <Grid container spacing={2} sx={{ alignItems: 'center' }}>
          <Grid size={{ xs: 12, sm: 2.5 }}>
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
          <Grid size={{ xs: 12, sm: 3 }}>
            <SearchableSelect
              label="Comunidade"
              value={unidadeId}
              onChange={(e) => {
                setUnidadeId(e.target.value);
                setPage(0);
              }}
            >
              <MenuItem value="">Todas</MenuItem>
              {unidades.map((u) => (
                <MenuItem key={u.id} value={u.id}>{u.nome}</MenuItem>
              ))}
            </SearchableSelect>
          </Grid>
          <Grid size={{ xs: 12, sm: 2.5 }}>
            <SearchableSelect
              label="Meio"
              value={meioPagamento}
              onChange={(e) => {
                setMeioPagamento(e.target.value as MeioDevolucao | '');
                setPage(0);
              }}
            >
              <MenuItem value="">Todos</MenuItem>
              {MEIOS.map(([val, lbl]) => (
                <MenuItem key={val} value={val}>{lbl}</MenuItem>
              ))}
            </SearchableSelect>
          </Grid>
          <Grid size={{ xs: 12, sm: 2 }}>
            <SearchableSelect
              label="Status"
              value={status}
              onChange={(e) => {
                setStatus(e.target.value as StatusDevolucao | '');
                setPage(0);
              }}
            >
              <MenuItem value="">Todos</MenuItem>
              <MenuItem value="CONFIRMADA">Confirmada</MenuItem>
              <MenuItem value="ESTORNADA">Estornada</MenuItem>
            </SearchableSelect>
          </Grid>
          {canManage && (
            <Grid size={{ xs: 12, sm: 2 }} sx={{ display: 'flex', justifyContent: { xs: 'flex-start', sm: 'flex-end' } }}>
              <ActionButton title="Registrar devolução" label="Registrar" icon={<AddIcon />} color="primary" onClick={onRegistrar} />
            </Grid>
          )}
        </Grid>
      </Paper>

      <TableContainer component={Paper}>
        <Table size="small">
          <TableHead>
            <TableRow sx={{ bgcolor: 'action.hover' }}>
              <TableCell>Recibo</TableCell>
              <TableCell>Dizimista</TableCell>
              <TableCell>Competência</TableCell>
              <TableCell>Tipo</TableCell>
              <TableCell>Meio</TableCell>
              {mostrarValor && <TableCell align="right">Valor</TableCell>}
              <TableCell>Status</TableCell>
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
            ) : paginadas.length === 0 ? (
              <TableRow>
                <TableCell colSpan={colSpan}>
                  <EmptyState
                    icon={<ReceiptLongIcon />}
                    title="Nenhuma devolução encontrada"
                    description="Não há lançamentos para os filtros selecionados."
                  />
                </TableCell>
              </TableRow>
            ) : (
              paginadas.map((d) => (
                <TableRow
                  key={d.id}
                  hover
                  role="button"
                  tabIndex={0}
                  sx={{ cursor: 'pointer' }}
                  onClick={() => onVerRecibo(d)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onVerRecibo(d);
                    }
                  }}
                >
                  <TableCell>{d.numeroRecibo}</TableCell>
                  <TableCell>{d.codigoDizimista} — {d.nomeDizimista}</TableCell>
                  <TableCell>{d.competencia}</TableCell>
                  <TableCell>{TIPO_DEVOLUCAO_LABELS[d.tipoDevolucao]}</TableCell>
                  <TableCell>{MEIO_DEVOLUCAO_LABELS[d.meioPagamento]}</TableCell>
                  {mostrarValor && <TableCell align="right">{formatarMoeda(d.valor)}</TableCell>}
                  <TableCell><StatusIcon {...getStatusDevolucaoMeta(d.status)} /></TableCell>
                  <TableCell align="right" onClick={(e) => e.stopPropagation()}>
                    <TableActionMenu actions={montarAcoes(d)} />
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
          <SearchableTablePagination
            colSpan={colSpan}
            count={devolucoes.length}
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
