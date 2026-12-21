import { useMemo, useState } from 'react';
import { Chip, Grid, MenuItem, Paper, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Tooltip, Typography } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import GavelIcon from '@mui/icons-material/Gavel';
import VisibilityIcon from '@mui/icons-material/Visibility';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import ActionButton from '@/shared/presentation/components/ActionButton';
import SearchField from '@/shared/presentation/components/SearchField';
import SearchableSelect from '@/shared/presentation/components/SearchableSelect';
import TableActionMenu, { type TableAction } from '@/shared/presentation/components/TableActionMenu';
import SearchableTablePagination from '@/shared/presentation/components/SearchableTablePagination';
import { SACRAMENTO_DECLARADO_LABELS } from '@/shared/utils/statusMeta/sacramentos';
import { CONDICAO_CATECUMENAL_LABELS, MODALIDADE_LABELS, STATUS_INSCRICAO_META } from '@/shared/utils/statusMeta/catequeseStatus';
import type { InscricaoCatequese, StatusInscricaoCatequese } from '@/contextos/catequese/domain/catequese';

interface Props {
  inscricoes: InscricaoCatequese[];
  canManage: boolean;
  canDecidirTardia: boolean;
  onNova: () => void;
  onVisualizar: (i: InscricaoCatequese) => void;
  onDecidirTardia: (i: InscricaoCatequese) => void;
  onAtualizarStatus: (id: string, status: StatusInscricaoCatequese) => void;
}

/** Aba de Inscrições com acompanhamento de frequência pastoral e discernimento de admissões tardias. */
export const InscricoesCatequeseTab = ({ inscricoes, canManage, canDecidirTardia, onNova, onVisualizar, onDecidirTardia, onAtualizarStatus }: Props) => {
  const [busca, setBusca] = useState('');
  const [statusFiltro, setStatusFiltro] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const filtradas = useMemo(() => inscricoes.filter((i) => {
    if (statusFiltro && i.status !== statusFiltro) return false;
    if (busca.trim()) {
      const q = busca.toLowerCase();
      return i.catequizandoNome.toLowerCase().includes(q) || (i.turmaNome ?? '').toLowerCase().includes(q);
    }
    return true;
  }), [inscricoes, busca, statusFiltro]);

  const paginadas = filtradas.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

  return (
    <Stack spacing={2}>
      <Paper sx={{ p: 2 }}>
        <Grid container spacing={2} sx={{ alignItems: 'center' }}>
          <Grid size={{ xs: 12, sm: 5 }}>
            <SearchField placeholder="Buscar catequizando ou turma" value={busca} onChange={(val) => { setBusca(val); setPage(0); }} />
          </Grid>
          <Grid size={{ xs: 12, sm: 4 }}>
            <SearchableSelect label="Status" value={statusFiltro} onChange={(e) => { setStatusFiltro(e.target.value); setPage(0); }}>
              <MenuItem value="">Todos</MenuItem>
              {(Object.keys(STATUS_INSCRICAO_META) as StatusInscricaoCatequese[]).map((s) => <MenuItem key={s} value={s}>{STATUS_INSCRICAO_META[s].label}</MenuItem>)}
            </SearchableSelect>
          </Grid>
          <Grid size={{ xs: 12, sm: 3 }} sx={{ display: 'flex', justifyContent: { sm: 'flex-end' } }}>
            {canManage && <ActionButton title="Nova Inscrição" label="Nova Inscrição" variant="contained" icon={<AddIcon />} onClick={onNova} />}
          </Grid>
        </Grid>
      </Paper>

      <TableContainer component={Paper}>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Catequizando</TableCell>
              <TableCell>Turma / Modalidade</TableCell>
              <TableCell>Condição</TableCell>
              <TableCell>Frequência</TableCell>
              <TableCell>Status</TableCell>
              <TableCell align="right">Ações</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {paginadas.map((i) => {
              const meta = STATUS_INSCRICAO_META[i.status];
              const actions: TableAction[] = [
                { label: 'Visualizar', icon: <VisibilityIcon fontSize="small" color="primary" />, onClick: () => onVisualizar(i) },
              ];
              if (canDecidirTardia && i.status === 'EM_DISCERNIMENTO_ADMISSAO_TARDIA') {
                actions.push({ label: 'Registrar discernimento', icon: <GavelIcon fontSize="small" color="primary" />, onClick: () => onDecidirTardia(i) });
              }
              if (canManage && i.status === 'INSCRITA') {
                actions.push({ label: 'Iniciar caminhada', icon: <CheckCircleIcon fontSize="small" color="success" />, onClick: () => onAtualizarStatus(i.id, 'EM_CAMINHADA') });
              }
              if (canManage && i.status === 'EM_CAMINHADA') {
                actions.push({ label: 'Marcar pronto p/ celebração', icon: <CheckCircleIcon fontSize="small" color="success" />, onClick: () => onAtualizarStatus(i.id, 'PRONTO_CELEBRACAO') });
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
                  <TableCell>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>{i.catequizandoNome}</Typography>
                    {i.responsavelNome && (
                      <Typography variant="caption" color="text.secondary">Resp.: {i.responsavelNome} {i.responsavelCpfMascarado ?? ''}</Typography>
                    )}
                    {i.pendenciasSacramentais.length > 0 && (
                      <Tooltip title="Sacramento declarado na inscrição e ainda não comprovado no cadastro do fiel. A Secretaria deve ajustar o cadastro.">
                        <Chip
                          size="small"
                          color="warning"
                          variant="outlined"
                          icon={<WarningAmberIcon />}
                          label={`Pendência: ${i.pendenciasSacramentais.map((s) => SACRAMENTO_DECLARADO_LABELS[s]).join(', ')}`}
                          sx={{ display: 'flex', mt: 0.5, width: 'fit-content' }}
                        />
                      </Tooltip>
                    )}
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">{i.turmaNome ?? 'Fila de espera'}</Typography>
                    <Typography variant="caption" color="text.secondary">{MODALIDADE_LABELS[i.modalidade]}</Typography>
                  </TableCell>
                  <TableCell>{CONDICAO_CATECUMENAL_LABELS[i.condicaoCatecumenal]}</TableCell>
                  <TableCell>
                    {i.frequencia.totalEncontros === 0 ? (
                      <Typography variant="caption" color="text.secondary">—</Typography>
                    ) : (
                      <Tooltip title={i.frequencia.motivoAtencao ?? `${i.frequencia.presentes}P · ${i.frequencia.justificadas}J · ${i.frequencia.ausentes}A`}>
                        <Chip
                          size="small"
                          icon={i.frequencia.atencaoPastoral ? <WarningAmberIcon /> : undefined}
                          label={`${i.frequencia.percentualParticipacao}%`}
                          color={i.frequencia.atencaoPastoral ? 'warning' : 'success'}
                        />
                      </Tooltip>
                    )}
                  </TableCell>
                  <TableCell><Chip size="small" icon={meta.icon} label={meta.label} color={meta.color} /></TableCell>
                  <TableCell align="right" onClick={(e) => e.stopPropagation()}>
                    <TableActionMenu actions={actions} />
                  </TableCell>
                </TableRow>
              );
            })}
            {filtradas.length === 0 && (
              <TableRow><TableCell colSpan={6} align="center">Nenhuma inscrição encontrada.</TableCell></TableRow>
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
