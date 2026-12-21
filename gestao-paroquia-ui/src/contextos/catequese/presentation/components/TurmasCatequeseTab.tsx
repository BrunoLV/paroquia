import { useMemo, useState } from 'react';
import { Card, CardContent, Checkbox, Chip, FormControlLabel, Grid, MenuItem, Paper, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import EventNoteIcon from '@mui/icons-material/EventNote';
import VisibilityIcon from '@mui/icons-material/Visibility';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import ActionButton from '@/shared/presentation/components/ActionButton';
import SearchField from '@/shared/presentation/components/SearchField';
import SearchableSelect from '@/shared/presentation/components/SearchableSelect';
import TableActionMenu, { type TableAction } from '@/shared/presentation/components/TableActionMenu';
import SearchableTablePagination from '@/shared/presentation/components/SearchableTablePagination';
import { MODALIDADE_LABELS, MODELO_ITINERARIO_META, STATUS_TURMA_META } from '@/shared/utils/statusMeta/catequeseStatus';
import type { ModalidadeCatequese, TurmaCatequese } from '@/contextos/catequese/domain/catequese';

interface Props {
  turmas: TurmaCatequese[];
  canManage: boolean;
  onNova: () => void;
  onEditar: (t: TurmaCatequese) => void;
  onAbrirWorkspace: (t: TurmaCatequese) => void;
}

/** Aba principal de Turmas com KPIs, filtro e marca explícita Sem itinerário vinculado. */
export const TurmasCatequeseTab = ({ turmas, canManage, onNova, onEditar, onAbrirWorkspace }: Props) => {
  const [busca, setBusca] = useState('');
  const [modalidade, setModalidade] = useState('');
  const [somenteSemItinerario, setSomenteSemItinerario] = useState(false);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const semItinerarioCount = useMemo(() => turmas.filter((t) => t.semItinerarioVinculado).length, [turmas]);
  const emAndamentoCount = useMemo(() => turmas.filter((t) => t.status === 'EM_ANDAMENTO').length, [turmas]);
  const totalInscritos = useMemo(() => turmas.reduce((acc, t) => acc + t.totalInscritosAtivos, 0), [turmas]);

  const filtradas = useMemo(() => turmas.filter((t) => {
    if (modalidade && t.modalidade !== modalidade) return false;
    if (somenteSemItinerario && !t.semItinerarioVinculado) return false;
    if (busca.trim()) {
      const q = busca.toLowerCase();
      return t.nome.toLowerCase().includes(q) || t.codigo.toLowerCase().includes(q) || t.unidadeTerritorialNome.toLowerCase().includes(q);
    }
    return true;
  }), [turmas, busca, modalidade, somenteSemItinerario]);

  const paginadas = filtradas.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

  return (
    <Stack spacing={2}>
      <Grid container spacing={2}>
        <Grid size={{ xs: 12, sm: 3 }}>
          <Card variant="outlined"><CardContent><Typography variant="caption" color="text.secondary">Total de Turmas</Typography><Typography variant="h5" sx={{ fontWeight: 700 }}>{turmas.length}</Typography></CardContent></Card>
        </Grid>
        <Grid size={{ xs: 12, sm: 3 }}>
          <Card variant="outlined"><CardContent><Typography variant="caption" color="text.secondary">Em Andamento</Typography><Typography variant="h5" sx={{ fontWeight: 700 }}>{emAndamentoCount}</Typography></CardContent></Card>
        </Grid>
        <Grid size={{ xs: 12, sm: 3 }}>
          <Card variant="outlined"><CardContent><Typography variant="caption" color="text.secondary">Catequizandos Ativos</Typography><Typography variant="h5" sx={{ fontWeight: 700 }}>{totalInscritos}</Typography></CardContent></Card>
        </Grid>
        <Grid size={{ xs: 12, sm: 3 }}>
          <Card variant="outlined" sx={{ borderColor: semItinerarioCount > 0 ? 'warning.main' : undefined }}>
            <CardContent>
              <Typography variant="caption" color="text.secondary">Sem itinerário vinculado</Typography>
              <Typography variant="h5" sx={{ fontWeight: 700, color: semItinerarioCount > 0 ? 'warning.dark' : 'text.primary' }}>{semItinerarioCount}</Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Paper sx={{ p: 2 }}>
        <Grid container spacing={2} sx={{ alignItems: 'center' }}>
          <Grid size={{ xs: 12, sm: 4 }}>
            <SearchField placeholder="Buscar turma, código ou comunidade" value={busca} onChange={(val) => { setBusca(val); setPage(0); }} />
          </Grid>
          <Grid size={{ xs: 12, sm: 3 }}>
            <SearchableSelect label="Modalidade" value={modalidade} onChange={(e) => { setModalidade(e.target.value); setPage(0); }}>
              <MenuItem value="">Todas</MenuItem>
              {(Object.keys(MODALIDADE_LABELS) as ModalidadeCatequese[]).map((m) => <MenuItem key={m} value={m}>{MODALIDADE_LABELS[m]}</MenuItem>)}
            </SearchableSelect>
          </Grid>
          <Grid size={{ xs: 12, sm: 3 }}>
            <FormControlLabel
              control={<Checkbox size="small" checked={somenteSemItinerario} onChange={(_, v) => { setSomenteSemItinerario(v); setPage(0); }} />}
              label="Sem itinerário vinculado"
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 2 }} sx={{ display: 'flex', justifyContent: { sm: 'flex-end' } }}>
            {canManage && <ActionButton title="Nova Turma" label="Nova Turma" variant="contained" icon={<AddIcon />} onClick={onNova} />}
          </Grid>
        </Grid>
      </Paper>

      <TableContainer component={Paper}>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Turma</TableCell>
              <TableCell>Modalidade / Modelo</TableCell>
              <TableCell>Itinerário</TableCell>
              <TableCell>Inscritos</TableCell>
              <TableCell>Status</TableCell>
              <TableCell align="right">Ações</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {paginadas.map((t) => {
              const statusMeta = STATUS_TURMA_META[t.status];
              const modeloMeta = MODELO_ITINERARIO_META[t.modeloItinerario];
              const actions: TableAction[] = [
                { label: 'Visualizar', icon: <VisibilityIcon fontSize="small" color="primary" />, onClick: () => onAbrirWorkspace(t) },
                { label: 'Agenda e Diário', icon: <EventNoteIcon fontSize="small" color="primary" />, onClick: () => onAbrirWorkspace(t) },
              ];
              if (canManage) {
                actions.push({ label: 'Editar', icon: <EditIcon fontSize="small" color="primary" />, onClick: () => onEditar(t) });
              }
              return (
                <TableRow
                  key={t.id}
                  hover
                  role="button"
                  tabIndex={0}
                  sx={{ cursor: 'pointer' }}
                  onClick={() => onAbrirWorkspace(t)}
                  onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onAbrirWorkspace(t); } }}
                >
                  <TableCell>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>{t.nome}</Typography>
                    <Typography variant="caption" color="text.secondary">{t.codigo} · {t.unidadeTerritorialNome}</Typography>
                  </TableCell>
                  <TableCell>
                    <Stack spacing={0.5} sx={{ alignItems: 'flex-start' }}>
                      <Typography variant="body2">{MODALIDADE_LABELS[t.modalidade]}</Typography>
                      <Chip size="small" variant="outlined" icon={modeloMeta.icon} label={modeloMeta.label} color={modeloMeta.color} />
                    </Stack>
                  </TableCell>
                  <TableCell>
                    {t.semItinerarioVinculado ? (
                      <Chip size="small" icon={<WarningAmberIcon />} label="Sem itinerário vinculado" color="warning" />
                    ) : (
                      <Typography variant="body2">{t.itinerarioNome}</Typography>
                    )}
                  </TableCell>
                  <TableCell>{t.totalInscritosAtivos} / {t.capacidadeVagas}</TableCell>
                  <TableCell><Chip size="small" icon={statusMeta.icon} label={statusMeta.label} color={statusMeta.color} /></TableCell>
                  <TableCell align="right" onClick={(e) => e.stopPropagation()}>
                    <TableActionMenu actions={actions} />
                  </TableCell>
                </TableRow>
              );
            })}
            {filtradas.length === 0 && (
              <TableRow><TableCell colSpan={6} align="center">Nenhuma turma encontrada.</TableCell></TableRow>
            )}
          </TableBody>
          <SearchableTablePagination
            count={filtradas.length}
            page={page}
            rowsPerPage={rowsPerPage}
            colSpan={6}
            onPageChange={(_, n) => setPage(n)}
            onRowsPerPageChange={(e) => { setRowsPerPage(Number(e.target.value)); setPage(0); }}
          />
        </Table>
      </TableContainer>
    </Stack>
  );
};
