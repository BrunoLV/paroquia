import { useState } from 'react';
import { Card, CardContent, Chip, Paper, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import ArchiveIcon from '@mui/icons-material/Archive';
import VerifiedUserIcon from '@mui/icons-material/VerifiedUser';
import VisibilityIcon from '@mui/icons-material/Visibility';
import ActionButton from '@/shared/presentation/components/ActionButton';
import TableActionMenu, { type TableAction } from '@/shared/presentation/components/TableActionMenu';
import SearchableTablePagination from '@/shared/presentation/components/SearchableTablePagination';
import { STATUS_PLANO_META } from '@/shared/utils/statusMeta/catequeseStatus';
import type { MinistroCatequista, PlanoCatequese } from '@/contextos/catequese/domain/catequese';

interface Props {
  planos: PlanoCatequese[];
  ministros: MinistroCatequista[];
  canManagePlanos: boolean;
  canHomologar: boolean;
  canManageMinistros: boolean;
  onNovoPlano: () => void;
  onVisualizarPlano: (p: PlanoCatequese) => void;
  onEditarPlano: (p: PlanoCatequese) => void;
  onHomologarPlano: (id: string) => void;
  onEncerrarPlano: (id: string) => void;
  onNovoMinistro: () => void;
  onVisualizarMinistro: (m: MinistroCatequista) => void;
  onEditarMinistro: (m: MinistroCatequista) => void;
}

/** Aba de Planos de Catequese (Cân. 776) e Ministros Catequistas (Antiquum Ministerium). */
export const PlanosCatequeseTab = ({
  planos,
  ministros,
  canManagePlanos,
  canHomologar,
  canManageMinistros,
  onNovoPlano,
  onVisualizarPlano,
  onEditarPlano,
  onHomologarPlano,
  onEncerrarPlano,
  onNovoMinistro,
  onVisualizarMinistro,
  onEditarMinistro,
}: Props) => {
  const [pageP, setPageP] = useState(0);
  const [rowsP, setRowsP] = useState(5);
  const [pageM, setPageM] = useState(0);
  const [rowsM, setRowsM] = useState(5);

  const planosPaginados = planos.slice(pageP * rowsP, pageP * rowsP + rowsP);
  const ministrosPaginados = ministros.slice(pageM * rowsM, pageM * rowsM + rowsM);

  return (
    <Stack spacing={3}>
      <Card variant="outlined" sx={{ borderRadius: 2 }}>
        <CardContent>
          <Stack direction={{ xs: 'column', sm: 'row' }} sx={{ justifyContent: 'space-between', alignItems: { sm: 'center' }, gap: 2, mb: 2 }}>
            <Typography variant="h6" sx={{ fontWeight: 700 }}>Planos de Catequese</Typography>
            {canManagePlanos && (
              <ActionButton title="Novo Plano" label="Novo Plano" variant="contained" icon={<AddIcon />} onClick={onNovoPlano} />
            )}
          </Stack>
          <TableContainer component={Paper} variant="outlined">
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Ano</TableCell>
                  <TableCell>Título</TableCell>
                  <TableCell>Âmbito</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell align="right">Ações</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {planosPaginados.map((p) => {
                  const meta = STATUS_PLANO_META[p.status];
                  const actions: TableAction[] = [
                    { label: 'Visualizar', icon: <VisibilityIcon fontSize="small" color="primary" />, onClick: () => onVisualizarPlano(p) },
                  ];
                  if (canManagePlanos) {
                    actions.push({ label: 'Editar', icon: <EditIcon fontSize="small" color="primary" />, onClick: () => onEditarPlano(p) });
                  }
                  if (canHomologar && p.status === 'RASCUNHO') {
                    actions.push({ label: 'Homologar', icon: <CheckCircleIcon fontSize="small" color="success" />, onClick: () => onHomologarPlano(p.id) });
                  }
                  if (canHomologar && p.status === 'VIGENTE') {
                    actions.push({ label: 'Encerrar', icon: <ArchiveIcon fontSize="small" color="error" />, onClick: () => onEncerrarPlano(p.id) });
                  }
                  return (
                    <TableRow
                      key={p.id}
                      hover
                      role="button"
                      tabIndex={0}
                      sx={{ cursor: 'pointer' }}
                      onClick={() => onVisualizarPlano(p)}
                      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onVisualizarPlano(p); } }}
                    >
                      <TableCell>{p.anoReferencia}</TableCell>
                      <TableCell>{p.titulo}</TableCell>
                      <TableCell>{p.unidadeTerritorialNome}</TableCell>
                      <TableCell><Chip size="small" icon={meta.icon} label={meta.label} color={meta.color} /></TableCell>
                      <TableCell align="right" onClick={(e) => e.stopPropagation()}>
                        <TableActionMenu actions={actions} />
                      </TableCell>
                    </TableRow>
                  );
                })}
                {planos.length === 0 && (
                  <TableRow><TableCell colSpan={5} align="center">Nenhum plano cadastrado.</TableCell></TableRow>
                )}
              </TableBody>
              <SearchableTablePagination
                count={planos.length}
                page={pageP}
                rowsPerPage={rowsP}
                colSpan={5}
                onPageChange={(_, n) => setPageP(n)}
                onRowsPerPageChange={(e) => { setRowsP(Number(e.target.value)); setPageP(0); }}
              />
            </Table>
          </TableContainer>
        </CardContent>
      </Card>

      <Card variant="outlined" sx={{ borderRadius: 2 }}>
        <CardContent>
          <Stack direction={{ xs: 'column', sm: 'row' }} sx={{ justifyContent: 'space-between', alignItems: { sm: 'center' }, gap: 2, mb: 2 }}>
            <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
              <VerifiedUserIcon color="primary" />
              <Typography variant="h6" sx={{ fontWeight: 700 }}>Ministros Catequistas Instituídos (Cân. 230 §1)</Typography>
            </Stack>
            {canManageMinistros && (
              <ActionButton title="Registrar Ministro" label="Registrar Ministro" variant="contained" icon={<AddIcon />} onClick={onNovoMinistro} />
            )}
          </Stack>
          <TableContainer component={Paper} variant="outlined">
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Ministro</TableCell>
                  <TableCell>Diocese / Decreto</TableCell>
                  <TableCell>Instituição</TableCell>
                  <TableCell>Termo Menores</TableCell>
                  <TableCell align="right">Ações</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {ministrosPaginados.map((m) => {
                  const actions: TableAction[] = [
                    { label: 'Visualizar', icon: <VisibilityIcon fontSize="small" color="primary" />, onClick: () => onVisualizarMinistro(m) },
                  ];
                  if (canManageMinistros) {
                    actions.push({ label: 'Editar', icon: <EditIcon fontSize="small" color="primary" />, onClick: () => onEditarMinistro(m) });
                  }
                  return (
                    <TableRow
                      key={m.id}
                      hover
                      role="button"
                      tabIndex={0}
                      sx={{ cursor: 'pointer' }}
                      onClick={() => onVisualizarMinistro(m)}
                      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onVisualizarMinistro(m); } }}
                    >
                      <TableCell>{m.fielNome}</TableCell>
                      <TableCell>{m.dioceseInstituicao}{m.referenciaDecreto ? ` · ${m.referenciaDecreto}` : ''}</TableCell>
                      <TableCell>{new Date(`${m.dataInstituicao}T12:00:00`).toLocaleDateString('pt-BR')}</TableCell>
                      <TableCell>
                        <Chip
                          size="small"
                          label={m.termoVigente ? 'Vigente' : 'Pendente'}
                          color={m.termoVigente ? 'success' : 'warning'}
                        />
                      </TableCell>
                      <TableCell align="right" onClick={(e) => e.stopPropagation()}>
                        <TableActionMenu actions={actions} />
                      </TableCell>
                    </TableRow>
                  );
                })}
                {ministros.length === 0 && (
                  <TableRow><TableCell colSpan={5} align="center">Nenhum ministro catequista cadastrado.</TableCell></TableRow>
                )}
              </TableBody>
              <SearchableTablePagination
                count={ministros.length}
                page={pageM}
                rowsPerPage={rowsM}
                colSpan={5}
                onPageChange={(_, n) => setPageM(n)}
                onRowsPerPageChange={(e) => { setRowsM(Number(e.target.value)); setPageM(0); }}
              />
            </Table>
          </TableContainer>
        </CardContent>
      </Card>
    </Stack>
  );
};
