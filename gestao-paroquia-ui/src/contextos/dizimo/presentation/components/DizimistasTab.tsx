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
  Typography,
} from '@mui/material';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import CancelIcon from '@mui/icons-material/Cancel';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import EditIcon from '@mui/icons-material/Edit';
import PauseCircleIcon from '@mui/icons-material/PauseCircle';
import PaymentsIcon from '@mui/icons-material/Payments';
import PeopleIcon from '@mui/icons-material/People';
import VisibilityIcon from '@mui/icons-material/Visibility';
import ActionButton from '@/shared/presentation/components/ActionButton';
import EmptyState from '@/shared/presentation/components/EmptyState';
import SearchField from '@/shared/presentation/components/SearchField';
import SearchableSelect from '@/shared/presentation/components/SearchableSelect';
import SearchableTablePagination from '@/shared/presentation/components/SearchableTablePagination';
import StatusIcon from '@/shared/presentation/components/StatusIcon';
import TableActionMenu, { type TableAction } from '@/shared/presentation/components/TableActionMenu';
import { useDizimistas } from '@/contextos/dizimo/presentation/hooks/useDizimo';
import type { DizimistaResumo, StatusDizimista } from '@/contextos/dizimo/domain/dizimo';
import { getSituacaoAssiduidadeMeta, getStatusDizimistaMeta } from '@/shared/utils/statusMeta/dizimoStatus';
import { formatarMoeda } from '@/contextos/dizimo/presentation/utils/dizimoExport';

interface UnidadeOpcao {
  id: string;
  nome: string;
}

interface DizimistasTabProps {
  unidades: UnidadeOpcao[];
  canManage: boolean;
  onNovo: () => void;
  onVisualizar: (dizimistaId: string) => void;
  onEditar: (dizimista: DizimistaResumo) => void;
  onAlterarStatus: (dizimista: DizimistaResumo, novoStatus: StatusDizimista) => void;
  onRegistrarDevolucao: (dizimistaId: string) => void;
}

/** Listagem e gestão cadastral dos dizimistas vinculados à paróquia. */
export const DizimistasTab = ({
  unidades,
  canManage,
  onNovo,
  onVisualizar,
  onEditar,
  onAlterarStatus,
  onRegistrarDevolucao,
}: DizimistasTabProps) => {
  const [status, setStatus] = useState<StatusDizimista | ''>('');
  const [unidadeId, setUnidadeId] = useState('');
  const [busca, setBusca] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const { data: dizimistas = [], isLoading } = useDizimistas({
    status: status || undefined,
    unidadeId: unidadeId || undefined,
    busca: busca.trim() || undefined,
  });

  const mostrarValor = dizimistas.some((d) => d.incluiValoresFinanceiros);
  const colSpan = mostrarValor ? 7 : 6;
  const paginados = dizimistas.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

  const montarAcoes = (d: DizimistaResumo): TableAction[] => {
    const acoes: TableAction[] = [
      { label: 'Visualizar', icon: <VisibilityIcon fontSize="small" color="primary" />, onClick: () => onVisualizar(d.id) },
    ];
    if (!canManage) return acoes;
    acoes.push({ label: 'Editar', icon: <EditIcon fontSize="small" color="primary" />, onClick: () => onEditar(d) });
    if (d.status === 'ATIVO') {
      acoes.push(
        { label: 'Registrar devolução', icon: <PaymentsIcon fontSize="small" color="success" />, onClick: () => onRegistrarDevolucao(d.id) },
        { label: 'Pausar', icon: <PauseCircleIcon fontSize="small" color="warning" />, onClick: () => onAlterarStatus(d, 'PAUSADO') },
        { label: 'Encerrar', icon: <CancelIcon fontSize="small" color="error" />, onClick: () => onAlterarStatus(d, 'ENCERRADO') },
      );
    } else if (d.status === 'PAUSADO') {
      acoes.push(
        { label: 'Reativar', icon: <CheckCircleIcon fontSize="small" color="success" />, onClick: () => onAlterarStatus(d, 'ATIVO') },
        { label: 'Encerrar', icon: <CancelIcon fontSize="small" color="error" />, onClick: () => onAlterarStatus(d, 'ENCERRADO') },
      );
    } else {
      acoes.push({ label: 'Reativar', icon: <CheckCircleIcon fontSize="small" color="success" />, onClick: () => onAlterarStatus(d, 'ATIVO') });
    }
    return acoes;
  };

  return (
    <Stack spacing={3}>
      <Paper sx={{ p: 2 }}>
        <Grid container spacing={2} sx={{ alignItems: 'center' }}>
          <Grid size={{ xs: 12, sm: 4 }}>
            <SearchField
              value={busca}
              placeholder="Buscar dizimista..."
              onChange={(v) => {
                setBusca(v);
                setPage(0);
              }}
              sx={{ maxWidth: '100%' }}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 3 }}>
            <SearchableSelect
              label="Status"
              value={status}
              onChange={(e) => {
                setStatus(e.target.value as StatusDizimista | '');
                setPage(0);
              }}
            >
              <MenuItem value="">Todos os status</MenuItem>
              <MenuItem value="ATIVO">Ativo</MenuItem>
              <MenuItem value="PAUSADO">Pausado</MenuItem>
              <MenuItem value="ENCERRADO">Encerrado</MenuItem>
            </SearchableSelect>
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
              <MenuItem value="">Todas as comunidades</MenuItem>
              {unidades.map((u) => (
                <MenuItem key={u.id} value={u.id}>{u.nome}</MenuItem>
              ))}
            </SearchableSelect>
          </Grid>
          {canManage && (
            <Grid size={{ xs: 12, sm: 2 }} sx={{ display: 'flex', justifyContent: { xs: 'flex-start', sm: 'flex-end' } }}>
              <ActionButton title="Novo dizimista" icon={<PersonAddIcon />} color="primary" onClick={onNovo} />
            </Grid>
          )}
        </Grid>
      </Paper>

      <TableContainer component={Paper}>
        <Table size="small">
          <TableHead>
            <TableRow sx={{ bgcolor: 'action.hover' }}>
              <TableCell>Código</TableCell>
              <TableCell>Nome</TableCell>
              <TableCell>Comunidade</TableCell>
              <TableCell>Status</TableCell>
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
                    icon={<PeopleIcon />}
                    title="Nenhum dizimista cadastrado"
                    description="Cadastre o primeiro dizimista com consentimento específico LGPD pelo botão Novo."
                  />
                </TableCell>
              </TableRow>
            ) : (
              paginados.map((d) => (
                <TableRow
                  key={d.id}
                  hover
                  role="button"
                  tabIndex={0}
                  sx={{ cursor: 'pointer' }}
                  onClick={() => onVisualizar(d.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onVisualizar(d.id);
                    }
                  }}
                >
                  <TableCell>{d.codigoDizimista}</TableCell>
                  <TableCell>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>{d.nomeExibicao}</Typography>
                  </TableCell>
                  <TableCell>{d.unidadeNome}</TableCell>
                  <TableCell><StatusIcon {...getStatusDizimistaMeta(d.status)} /></TableCell>
                  <TableCell><StatusIcon {...getSituacaoAssiduidadeMeta(d.situacaoAssiduidade)} /></TableCell>
                  {mostrarValor && <TableCell align="right">{formatarMoeda(d.valorCompromisso)}</TableCell>}
                  <TableCell align="right" onClick={(e) => e.stopPropagation()}>
                    <TableActionMenu actions={montarAcoes(d)} />
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
          <SearchableTablePagination
            colSpan={colSpan}
            count={dizimistas.length}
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
