import { useMemo, useState } from 'react';
import { Chip, Grid, MenuItem, Paper, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import MenuBookIcon from '@mui/icons-material/MenuBook';
import VisibilityIcon from '@mui/icons-material/Visibility';
import ActionButton from '@/shared/presentation/components/ActionButton';
import SearchField from '@/shared/presentation/components/SearchField';
import SearchableSelect from '@/shared/presentation/components/SearchableSelect';
import TableActionMenu, { type TableAction } from '@/shared/presentation/components/TableActionMenu';
import SearchableTablePagination from '@/shared/presentation/components/SearchableTablePagination';
import { MODALIDADE_LABELS, MODELO_ITINERARIO_META } from '@/shared/utils/statusMeta/catequeseStatus';
import type { ItinerarioCatequetico, ModalidadeCatequese } from '@/contextos/catequese/domain/catequese';

interface Props {
  itinerarios: ItinerarioCatequetico[];
  canManage: boolean;
  onNovo: () => void;
  onVisualizar: (i: ItinerarioCatequetico) => void;
  onEditar: (i: ItinerarioCatequetico) => void;
}

/** Aba de catálogo de itinerários, etapas, conteúdos e materiais impressos. */
export const ItinerariosCatequeseTab = ({ itinerarios, canManage, onNovo, onVisualizar, onEditar }: Props) => {
  const [busca, setBusca] = useState('');
  const [modalidadeFiltro, setModalidadeFiltro] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const filtrados = useMemo(() => itinerarios.filter((i) => {
    if (modalidadeFiltro && i.modalidade !== modalidadeFiltro) return false;
    if (busca.trim()) {
      const q = busca.toLowerCase();
      return i.nome.toLowerCase().includes(q)
        || i.codigo.toLowerCase().includes(q)
        || i.materiais.some((m) => m.titulo.toLowerCase().includes(q) || (m.editora ?? '').toLowerCase().includes(q));
    }
    return true;
  }), [itinerarios, busca, modalidadeFiltro]);

  const paginados = filtrados.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

  return (
    <Stack spacing={2}>
      <Paper sx={{ p: 2 }}>
        <Grid container spacing={2} sx={{ alignItems: 'center' }}>
          <Grid size={{ xs: 12, sm: 5 }}>
            <SearchField placeholder="Buscar itinerário ou material" value={busca} onChange={(val) => { setBusca(val); setPage(0); }} />
          </Grid>
          <Grid size={{ xs: 12, sm: 4 }}>
            <SearchableSelect label="Modalidade" value={modalidadeFiltro} onChange={(e) => { setModalidadeFiltro(e.target.value); setPage(0); }}>
              <MenuItem value="">Todas</MenuItem>
              {(Object.keys(MODALIDADE_LABELS) as ModalidadeCatequese[]).map((m) => <MenuItem key={m} value={m}>{MODALIDADE_LABELS[m]}</MenuItem>)}
            </SearchableSelect>
          </Grid>
          <Grid size={{ xs: 12, sm: 3 }} sx={{ display: 'flex', justifyContent: { sm: 'flex-end' } }}>
            {canManage && <ActionButton title="Novo Itinerário" label="Novo Itinerário" variant="contained" icon={<AddIcon />} onClick={onNovo} />}
          </Grid>
        </Grid>
      </Paper>

      <TableContainer component={Paper}>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Código</TableCell>
              <TableCell>Itinerário</TableCell>
              <TableCell>Modalidade</TableCell>
              <TableCell>Modelo</TableCell>
              <TableCell>Etapas / Encontros</TableCell>
              <TableCell>Materiais Impressos</TableCell>
              <TableCell align="right">Ações</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {paginados.map((i) => {
              const totalConteudos = i.etapas.reduce((acc, e) => acc + e.conteudos.length, 0);
              const modeloMeta = MODELO_ITINERARIO_META[i.modeloItinerario];
              const actions: TableAction[] = [
                { label: 'Visualizar', icon: <VisibilityIcon fontSize="small" color="primary" />, onClick: () => onVisualizar(i) },
              ];
              if (canManage) {
                actions.push({ label: 'Editar', icon: <EditIcon fontSize="small" color="primary" />, onClick: () => onEditar(i) });
              }
              return (
                <TableRow
                  key={i.id}
                  hover
                  role="button"
                  tabIndex={0}
                  sx={{ cursor: 'pointer' }}
                  onClick={() => onVisualizar(i)}
                  onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onVisualizar(i); } }}
                >
                  <TableCell>{i.codigo}</TableCell>
                  <TableCell>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>{i.nome}</Typography>
                  </TableCell>
                  <TableCell>{MODALIDADE_LABELS[i.modalidade]}</TableCell>
                  <TableCell><Chip size="small" icon={modeloMeta.icon} label={modeloMeta.label} color={modeloMeta.color} /></TableCell>
                  <TableCell>{i.etapas.length} etapa(s) · {totalConteudos} tema(s)</TableCell>
                  <TableCell>
                    <Stack direction="row" spacing={0.5} sx={{ flexWrap: 'wrap', gap: 0.5 }}>
                      {i.materiais.map((m, idx) => (
                        <Chip key={idx} size="small" variant="outlined" icon={<MenuBookIcon />} label={m.editora ? `${m.titulo} (${m.editora})` : m.titulo} />
                      ))}
                      {i.materiais.length === 0 && <Typography variant="caption" color="text.secondary">—</Typography>}
                    </Stack>
                  </TableCell>
                  <TableCell align="right" onClick={(e) => e.stopPropagation()}>
                    <TableActionMenu actions={actions} />
                  </TableCell>
                </TableRow>
              );
            })}
            {filtrados.length === 0 && (
              <TableRow><TableCell colSpan={7} align="center">Nenhum itinerário encontrado.</TableCell></TableRow>
            )}
          </TableBody>
          <SearchableTablePagination
            count={filtrados.length}
            page={page}
            rowsPerPage={rowsPerPage}
            colSpan={7}
            onPageChange={(_, n) => setPage(n)}
            onRowsPerPageChange={(e) => { setRowsPerPage(Number(e.target.value)); setPage(0); }}
          />
        </Table>
      </TableContainer>
    </Stack>
  );
};
