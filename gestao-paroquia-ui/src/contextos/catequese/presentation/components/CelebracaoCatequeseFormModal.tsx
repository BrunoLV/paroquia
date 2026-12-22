import { useEffect, useState } from 'react';
import { Box, Card, CardContent, Checkbox, Dialog, DialogActions, DialogContent, DialogTitle, FormControlLabel, Grid, MenuItem, Stack, TextField, Typography } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import SaveIcon from '@mui/icons-material/Save';
import EventIcon from '@mui/icons-material/Event';
import GroupsIcon from '@mui/icons-material/Groups';
import ActionButton from '@/shared/presentation/components/ActionButton';
import SearchableSelect from '@/shared/presentation/components/SearchableSelect';
import { DIALOG_CONTENT_SCROLL_SX } from '@/shared/presentation/theme/dialogStyles';
import { TIPO_CELEBRACAO_LABELS } from '@/shared/utils/statusMeta/catequeseStatus';
import type { AgendarCelebracaoPayload, InscricaoCatequese, TipoCelebracaoCatequese, TurmaCatequese } from '@/contextos/catequese/domain/catequese';

interface Props {
  open: boolean;
  turmas: TurmaCatequese[];
  inscricoes: InscricaoCatequese[];
  unidades: { id: string; nome: string }[];
  locais: { id: string; nome: string }[];
  ativos: { id: string; nome: string }[];
  isPending: boolean;
  onClose: () => void;
  onSave: (payload: AgendarCelebracaoPayload) => Promise<void>;
}

/** Modal de agendamento de sacramentos e ritos catecumenais sincronizados com /calendario. */
export const CelebracaoCatequeseFormModal = ({ open, turmas, inscricoes, unidades, locais, ativos, isPending, onClose, onSave }: Props) => {
  const [turmaId, setTurmaId] = useState('');
  const [tipo, setTipo] = useState<TipoCelebracaoCatequese>('PRIMEIRA_EUCARISTIA');
  const [titulo, setTitulo] = useState('');
  const [data, setData] = useState(() => new Date().toISOString().slice(0, 10));
  const [horaIni, setHoraIni] = useState('10:00');
  const [horaFim, setHoraFim] = useState('11:30');
  const [unidadeId, setUnidadeId] = useState('');
  const [localId, setLocalId] = useState('');
  const [ativoIds, setAtivoIds] = useState<string[]>([]);
  const [obs, setObs] = useState('');
  const [selecionados, setSelecionados] = useState<string[]>([]);
  const [erro, setErro] = useState('');

  useEffect(() => {
    if (!open) return;
    setTurmaId(turmas[0]?.id ?? '');
    setUnidadeId(turmas[0]?.unidadeTerritorialId ?? unidades[0]?.id ?? '');
    setTipo('PRIMEIRA_EUCARISTIA');
    setTitulo('');
    setLocalId('');
    setAtivoIds([]);
    setObs('');
    setSelecionados([]);
    setErro('');
  }, [open, turmas, unidades]);

  const candidatos = inscricoes.filter((i) => i.turmaId === turmaId && i.status !== 'DESLIGADA');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!turmaId || !unidadeId || !titulo.trim()) {
      setErro('Turma, comunidade e título são obrigatórios.');
      return;
    }
    setErro('');
    await onSave({
      turmaId,
      tipoCelebracao: tipo,
      titulo: titulo.trim(),
      dataHoraInicioUtc: new Date(`${data}T${horaIni}:00`).toISOString(),
      dataHoraFimUtc: new Date(`${data}T${horaFim}:00`).toISOString(),
      unidadeTerritorialId: unidadeId,
      localId: localId || null,
      ativoIds,
      observacoesLiturgicas: obs || undefined,
      participantes: selecionados.map((inscricaoId) => ({
        inscricaoId,
        padrinhoConfirmado: false,
        presenteNaCelebracao: false,
      })),
    });
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>Agendar Celebração / Rito</DialogTitle>
      <Box component="form" onSubmit={handleSubmit} noValidate>
        <DialogContent dividers sx={DIALOG_CONTENT_SCROLL_SX}>
          <Stack spacing={2.5}>
            <Card variant="outlined" sx={{ borderRadius: 2 }}>
              <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 2 }}>
                  <EventIcon color="primary" fontSize="small" />
                  <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'primary.main' }}>Dados da Celebração</Typography>
                </Stack>
                <Grid container spacing={2}>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <SearchableSelect label="Turma *" value={turmaId} onChange={(e) => { setTurmaId(e.target.value); setSelecionados([]); }}>
                      {turmas.map((t) => <MenuItem key={t.id} value={t.id}>{t.nome}</MenuItem>)}
                    </SearchableSelect>
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <SearchableSelect<TipoCelebracaoCatequese> label="Tipo *" value={tipo} onChange={(e) => setTipo(e.target.value)}>
                      {(Object.keys(TIPO_CELEBRACAO_LABELS) as TipoCelebracaoCatequese[]).map((t) => <MenuItem key={t} value={t}>{TIPO_CELEBRACAO_LABELS[t]}</MenuItem>)}
                    </SearchableSelect>
                  </Grid>
                  <Grid size={{ xs: 12 }}>
                    <TextField size="small" fullWidth required label="Título" value={titulo} onChange={(e) => setTitulo(e.target.value)} error={Boolean(erro)} helperText={erro || undefined} />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 4 }}>
                    <TextField type="date" size="small" fullWidth label="Data" value={data} onChange={(e) => setData(e.target.value)} slotProps={{ inputLabel: { shrink: true } }} />
                  </Grid>
                  <Grid size={{ xs: 6, sm: 2 }}>
                    <TextField type="time" size="small" fullWidth label="Início" value={horaIni} onChange={(e) => setHoraIni(e.target.value)} slotProps={{ inputLabel: { shrink: true } }} />
                  </Grid>
                  <Grid size={{ xs: 6, sm: 2 }}>
                    <TextField type="time" size="small" fullWidth label="Fim" value={horaFim} onChange={(e) => setHoraFim(e.target.value)} slotProps={{ inputLabel: { shrink: true } }} />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 4 }}>
                    <SearchableSelect label="Comunidade *" value={unidadeId} onChange={(e) => setUnidadeId(e.target.value)}>
                      {unidades.map((u) => <MenuItem key={u.id} value={u.id}>{u.nome}</MenuItem>)}
                    </SearchableSelect>
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <SearchableSelect label="Local / Igreja (reserva)" value={localId} onChange={(e) => setLocalId(e.target.value)}>
                      <MenuItem value="">Padrão da turma</MenuItem>
                      {locais.map((l) => <MenuItem key={l.id} value={l.id}>{l.nome}</MenuItem>)}
                    </SearchableSelect>
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <SearchableSelect<string[]> multiple label="Ativos patrimoniais (opcional)" value={ativoIds} onChange={(e) => setAtivoIds(e.target.value)}>
                      {ativos.map((a) => <MenuItem key={a.id} value={a.id}>{a.nome}</MenuItem>)}
                    </SearchableSelect>
                  </Grid>
                  <Grid size={{ xs: 12 }}>
                    <TextField size="small" fullWidth multiline minRows={2} label="Observações litúrgicas" value={obs} onChange={(e) => setObs(e.target.value)} />
                  </Grid>
                </Grid>
              </CardContent>
            </Card>

            <Card variant="outlined" sx={{ borderRadius: 2 }}>
              <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 2 }}>
                  <GroupsIcon color="primary" fontSize="small" />
                  <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'primary.main' }}>Participantes da Turma ({candidatos.length})</Typography>
                </Stack>
                <Stack>
                  {candidatos.map((i) => (
                    <FormControlLabel
                      key={i.id}
                      control={
                        <Checkbox
                          size="small"
                          checked={selecionados.includes(i.id)}
                          onChange={(_, checked) => setSelecionados((prev) => checked ? [...prev, i.id] : prev.filter((id) => id !== i.id))}
                        />
                      }
                      label={i.catequizandoNome}
                    />
                  ))}
                  {candidatos.length === 0 && <Typography variant="body2" color="text.secondary">Nenhum catequizando ativo nesta turma.</Typography>}
                </Stack>
              </CardContent>
            </Card>
          </Stack>
        </DialogContent>
        <DialogActions>
          <ActionButton title="Cancelar" icon={<CloseIcon />} color="secondary" onClick={onClose} />
          <ActionButton title="Agendar celebração" label="Agendar" type="submit" icon={<SaveIcon />} disabled={isPending} />
        </DialogActions>
      </Box>
    </Dialog>
  );
};
