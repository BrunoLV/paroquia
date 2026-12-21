import { useMemo, useState } from 'react';
import { Chip, Grid, MenuItem, Paper, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import MenuBookIcon from '@mui/icons-material/MenuBook';
import PrintIcon from '@mui/icons-material/Print';
import EventBusyIcon from '@mui/icons-material/EventBusy';
import VisibilityIcon from '@mui/icons-material/Visibility';
import ActionButton from '@/shared/presentation/components/ActionButton';
import SearchField from '@/shared/presentation/components/SearchField';
import SearchableSelect from '@/shared/presentation/components/SearchableSelect';
import TableActionMenu, { type TableAction } from '@/shared/presentation/components/TableActionMenu';
import SearchableTablePagination from '@/shared/presentation/components/SearchableTablePagination';
import { imprimirCertificadoPrimeiraEucaristia } from '@/contextos/catequese/presentation/utils/catequeseExport';
import { STATUS_CELEBRACAO_META, TIPO_CELEBRACAO_LABELS } from '@/shared/utils/statusMeta/catequeseStatus';
import type { CelebracaoCatequese, StatusCelebracaoCatequese, TipoCelebracaoCatequese } from '@/contextos/catequese/domain/catequese';

interface Props {
  celebracoes: CelebracaoCatequese[];
  canManage: boolean;
  canGerarRascunhos: boolean;
  onNova: () => void;
  onVisualizar: (c: CelebracaoCatequese) => void;
  onAtualizarStatus: (id: string, status: StatusCelebracaoCatequese) => void;
  onGerarRascunhos: (id: string) => void;
}

/** Aba de Celebrações e Ritos com certificado pastoral de 1ª Eucaristia e geração de rascunhos em Sacramentos. */
export const CelebracoesCatequeseTab = ({ celebracoes, canManage, canGerarRascunhos, onNova, onVisualizar, onAtualizarStatus, onGerarRascunhos }: Props) => {
  const [busca, setBusca] = useState('');
  const [tipoFiltro, setTipoFiltro] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const filtradas = useMemo(() => celebracoes.filter((c) => {
    if (tipoFiltro && c.tipoCelebracao !== tipoFiltro) return false;
    if (busca.trim()) {
      const q = busca.toLowerCase();
      return c.titulo.toLowerCase().includes(q) || c.turmaNome.toLowerCase().includes(q);
    }
    return true;
  }), [celebracoes, busca, tipoFiltro]);

  const paginadas = filtradas.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

  return (
    <Stack spacing={2}>
      <Paper sx={{ p: 2 }}>
        <Grid container spacing={2} sx={{ alignItems: 'center' }}>
          <Grid size={{ xs: 12, sm: 5 }}>
            <SearchField placeholder="Buscar celebração ou turma" value={busca} onChange={(val) => { setBusca(val); setPage(0); }} />
          </Grid>
          <Grid size={{ xs: 12, sm: 4 }}>
            <SearchableSelect label="Tipo" value={tipoFiltro} onChange={(e) => { setTipoFiltro(e.target.value); setPage(0); }}>
              <MenuItem value="">Todos</MenuItem>
              {(Object.keys(TIPO_CELEBRACAO_LABELS) as TipoCelebracaoCatequese[]).map((t) => <MenuItem key={t} value={t}>{TIPO_CELEBRACAO_LABELS[t]}</MenuItem>)}
            </SearchableSelect>
          </Grid>
          <Grid size={{ xs: 12, sm: 3 }} sx={{ display: 'flex', justifyContent: { sm: 'flex-end' } }}>
            {canManage && <ActionButton title="Agendar Celebração" label="Agendar Celebração" variant="contained" icon={<AddIcon />} onClick={onNova} />}
          </Grid>
        </Grid>
      </Paper>

      <TableContainer component={Paper}>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Data / Hora</TableCell>
              <TableCell>Celebração</TableCell>
              <TableCell>Turma / Comunidade</TableCell>
              <TableCell>Participantes</TableCell>
              <TableCell>Status</TableCell>
              <TableCell align="right">Ações</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {paginadas.map((c) => {
              const meta = STATUS_CELEBRACAO_META[c.status];
              const actions: TableAction[] = [
                { label: 'Visualizar', icon: <VisibilityIcon fontSize="small" color="primary" />, onClick: () => onVisualizar(c) },
              ];
              if (canGerarRascunhos && c.permiteGerarRascunhoAssento && c.participantes.length > 0) {
                actions.push({
                  label: 'Gerar rascunhos em Sacramentos',
                  icon: <MenuBookIcon fontSize="small" color="primary" />,
                  onClick: () => onGerarRascunhos(c.id),
                });
              }
              if (c.tipoCelebracao === 'PRIMEIRA_EUCARISTIA' && c.participantes.length > 0) {
                actions.push({
                  label: 'Certificado pastoral (1ª Eucaristia)',
                  icon: <PrintIcon fontSize="small" color="primary" />,
                  onClick: () => c.participantes.forEach((p) => imprimirCertificadoPrimeiraEucaristia(c, p.catequizandoNome)),
                });
              }
              if (canManage && c.status !== 'REALIZADA' && c.status !== 'CANCELADA') {
                actions.push({ label: 'Marcar realizada', icon: <CheckCircleIcon fontSize="small" color="success" />, onClick: () => onAtualizarStatus(c.id, 'REALIZADA') });
                actions.push({ label: 'Cancelar', icon: <EventBusyIcon fontSize="small" color="error" />, onClick: () => onAtualizarStatus(c.id, 'CANCELADA') });
              }
              return (
                <TableRow
                  key={c.id}
                  hover
                  role="button"
                  tabIndex={0}
                  sx={{ cursor: 'pointer' }}
                  onClick={() => onVisualizar(c)}
                  onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onVisualizar(c); } }}
                >
                  <TableCell>{new Date(c.dataHoraInicioUtc).toLocaleString('pt-BR')}</TableCell>
                  <TableCell>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>{c.titulo}</Typography>
                    <Typography variant="caption" color="text.secondary">{TIPO_CELEBRACAO_LABELS[c.tipoCelebracao]}</Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">{c.turmaNome}</Typography>
                    <Typography variant="caption" color="text.secondary">{c.unidadeTerritorialNome}</Typography>
                  </TableCell>
                  <TableCell>{c.participantes.length}</TableCell>
                  <TableCell><Chip size="small" icon={meta.icon} label={meta.label} color={meta.color} /></TableCell>
                  <TableCell align="right" onClick={(e) => e.stopPropagation()}>
                    <TableActionMenu actions={actions} />
                  </TableCell>
                </TableRow>
              );
            })}
            {filtradas.length === 0 && (
              <TableRow><TableCell colSpan={6} align="center">Nenhuma celebração agendada.</TableCell></TableRow>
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
