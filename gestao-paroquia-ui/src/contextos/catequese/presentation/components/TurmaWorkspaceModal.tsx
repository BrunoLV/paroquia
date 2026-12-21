import { useState } from 'react';
import { Alert, Box, Card, CardContent, Chip, Dialog, DialogActions, DialogContent, DialogTitle, Grid, MenuItem, Stack, Tab, Tabs, TextField, Typography } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import AddIcon from '@mui/icons-material/Add';
import DownloadIcon from '@mui/icons-material/Download';
import DeleteIcon from '@mui/icons-material/Delete';
import EventBusyIcon from '@mui/icons-material/EventBusy';
import ActionButton from '@/shared/presentation/components/ActionButton';
import SearchableSelect from '@/shared/presentation/components/SearchableSelect';
import { DIALOG_CONTENT_SCROLL_SX } from '@/shared/presentation/theme/dialogStyles';
import { useNotification } from '@/shared/presentation/context/NotificationContext';
import { extractErrorMessage } from '@/shared/utils/errorUtils';
import { useAgendaTurma, useCatequeseMutations, useDiarioBordo, useInscricoesCatequese } from '@/contextos/catequese/presentation/hooks/useCatequese';
import { exportarDiarioBordoCsv } from '@/contextos/catequese/presentation/utils/catequeseExport';
import {
  PRESENCA_LABELS,
  QUALIFICACAO_CATEQUISTA_LABELS,
  STATUS_ENCONTRO_META,
  TIPO_EVENTO_TURMA_LABELS,
} from '@/shared/utils/statusMeta/catequeseStatus';
import type {
  ItinerarioCatequetico,
  StatusCoberturaConteudo,
  StatusPresencaEncontro,
  TipoEventoTurma,
  TurmaCatequese,
} from '@/contextos/catequese/domain/catequese';

interface Props {
  turma: TurmaCatequese | null;
  itinerarios: ItinerarioCatequetico[];
  locais: { id: string; nome: string }[];
  ativos: { id: string; nome: string }[];
  fieis: { id: string; nome: string }[];
  canManageTurma: boolean;
  onClose: () => void;
}

/** Workspace da turma: Agenda Vinculada (/calendario), Diário de Bordo flexível e Catequistas qualificados. */
export const TurmaWorkspaceModal = ({ turma, itinerarios, locais, ativos, fieis, canManageTurma, onClose }: Props) => {
  const { showSuccess, showError } = useNotification();
  const [tab, setTab] = useState<'AGENDA' | 'DIARIO' | 'CATEQUISTAS'>('AGENDA');
  const mutations = useCatequeseMutations();

  const turmaId = turma?.id ?? null;
  const { data: agenda = [] } = useAgendaTurma(turmaId, Boolean(turma));
  const { data: diario = [] } = useDiarioBordo(turmaId, Boolean(turma));
  const { data: inscritos = [] } = useInscricoesCatequese(turmaId ?? undefined, Boolean(turma));

  const [tipoEvento, setTipoEvento] = useState<TipoEventoTurma>('ENCONTRO_REGULAR');
  const [tituloEnc, setTituloEnc] = useState('');
  const [dataEnc, setDataEnc] = useState(() => new Date().toISOString().slice(0, 10));
  const [horaIni, setHoraIni] = useState('09:00');
  const [horaFim, setHoraFim] = useState('10:30');
  const [localEnc, setLocalEnc] = useState('');
  const [ativosEnc, setAtivosEnc] = useState<string[]>([]);
  const [repeticoes, setRepeticoes] = useState(1);

  const [tituloDiario, setTituloDiario] = useState('');
  const [resumoDiario, setResumoDiario] = useState('');
  const [materiaisDiario, setMateriaisDiario] = useState('');
  const [encaminhamentos, setEncaminhamentos] = useState('');
  const [obsPastoral, setObsPastoral] = useState('');
  const [dataDiario, setDataDiario] = useState(() => new Date().toISOString().slice(0, 10));
  const [encontroRef, setEncontroRef] = useState('');
  const [coberturaMap, setCoberturaMap] = useState<Record<string, StatusCoberturaConteudo>>({});
  const [presencaMap, setPresencaMap] = useState<Record<string, StatusPresencaEncontro>>({});

  const [catequistaFielId, setCatequistaFielId] = useState('');
  const [papelNaTurma, setPapelNaTurma] = useState('CATEQUISTA');

  if (!turma) return null;

  const itinerarioTurma = itinerarios.find((i) => i.id === turma.itinerarioId);
  const conteudosPrevistos = itinerarioTurma?.etapas.flatMap((e) => e.conteudos) ?? [];

  const handleAgendar = async () => {
    if (!tituloEnc.trim()) {
      showError('Informe o título do encontro ou evento.');
      return;
    }
    try {
      const inicio = new Date(`${dataEnc}T${horaIni}:00`).toISOString();
      const fim = new Date(`${dataEnc}T${horaFim}:00`).toISOString();
      await mutations.agendarEncontro.mutateAsync({
        turmaId: turma.id,
        payload: {
          tipoEventoTurma: tipoEvento,
          titulo: tituloEnc.trim(),
          dataHoraInicioUtc: inicio,
          dataHoraFimUtc: fim,
          localId: localEnc || turma.localId || null,
          ativoIds: ativosEnc,
          repeticoesSemanais: Math.max(1, repeticoes),
        },
      });
      showSuccess('Encontro(s) agendado(s) e sincronizado(s) com o Calendário.');
      setTituloEnc('');
      setAtivosEnc([]);
      setRepeticoes(1);
    } catch (err: unknown) {
      showError(extractErrorMessage(err, 'Erro ao agendar encontro.'));
    }
  };

  const handleRegistrarDiario = async () => {
    if (!tituloDiario.trim() || !resumoDiario.trim()) {
      showError('Informe título e resumo das atividades.');
      return;
    }
    try {
      const conteudosTrabalhados = Object.entries(coberturaMap)
        .filter(([, status]) => Boolean(status))
        .map(([encontroConteudoId, statusCobertura]) => ({ encontroConteudoId, statusCobertura }));
      const presencas = inscritos.map((ins) => ({
        inscricaoId: ins.id,
        statusPresenca: presencaMap[ins.id] ?? 'PRESENTE',
      }));
      await mutations.registrarDiario.mutateAsync({
        turmaId: turma.id,
        payload: {
          encontroTurmaId: encontroRef || null,
          dataAtividade: dataDiario,
          tituloAtividade: tituloDiario.trim(),
          resumoAtividades: resumoDiario.trim(),
          materiaisUtilizados: materiaisDiario || undefined,
          encaminhamentosProximoEncontro: encaminhamentos || undefined,
          observacoesPastorais: obsPastoral || undefined,
          conteudosTrabalhados,
          presencas,
        },
      });
      showSuccess('Registro salvo no diário de bordo.');
      setTituloDiario('');
      setResumoDiario('');
      setMateriaisDiario('');
      setEncaminhamentos('');
      setObsPastoral('');
      setCoberturaMap({});
    } catch (err: unknown) {
      showError(extractErrorMessage(err, 'Erro ao registrar diário de bordo.'));
    }
  };

  const handleAlocarCatequista = async () => {
    if (!catequistaFielId) return;
    try {
      const res = await mutations.alocarCatequista.mutateAsync({ turmaId: turma.id, fielId: catequistaFielId, papelNaTurma });
      showSuccess(res.alerta ? `Catequista alocado. ${res.alerta}` : 'Catequista alocado com sucesso.');
      setCatequistaFielId('');
    } catch (err: unknown) {
      showError(extractErrorMessage(err, 'Falha ao alocar catequista.'));
    }
  };

  return (
    <Dialog open={Boolean(turma)} onClose={onClose} maxWidth="lg" fullWidth>
      <DialogTitle>{turma.nome} ({turma.codigo})</DialogTitle>
      <DialogContent dividers sx={DIALOG_CONTENT_SCROLL_SX}>
        <Stack spacing={2}>
          {turma.semItinerarioVinculado && (
            <Alert severity="warning">Esta turma ainda está marcada como <strong>Sem itinerário vinculado</strong>. Vincule na edição da turma quando definido.</Alert>
          )}
          <Tabs value={tab} onChange={(_, v) => setTab(v)}>
            <Tab value="AGENDA" label={`Agenda Vinculada (${agenda.length})`} />
            <Tab value="DIARIO" label={`Diário de Bordo (${diario.length})`} />
            <Tab value="CATEQUISTAS" label={`Catequistas (${turma.catequistas.length})`} />
          </Tabs>

          {tab === 'AGENDA' && (
            <Stack spacing={2}>
              <Card variant="outlined" sx={{ borderRadius: 2 }}>
                <CardContent>
                  <Typography variant="subtitle2" sx={{ mb: 1.5, fontWeight: 700 }}>Agendar Encontro / Evento (sincroniza com /calendario e /reservas)</Typography>
                  <Grid container spacing={2}>
                    <Grid size={{ xs: 12, sm: 4 }}>
                      <SearchableSelect<TipoEventoTurma> label="Tipo" value={tipoEvento} onChange={(e) => setTipoEvento(e.target.value)}>
                        {(Object.keys(TIPO_EVENTO_TURMA_LABELS) as TipoEventoTurma[]).map((t) => <MenuItem key={t} value={t}>{TIPO_EVENTO_TURMA_LABELS[t]}</MenuItem>)}
                      </SearchableSelect>
                    </Grid>
                    <Grid size={{ xs: 12, sm: 8 }}>
                      <TextField size="small" fullWidth label="Título" value={tituloEnc} onChange={(e) => setTituloEnc(e.target.value)} />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 3 }}>
                      <TextField type="date" size="small" fullWidth label="Data" value={dataEnc} onChange={(e) => setDataEnc(e.target.value)} slotProps={{ inputLabel: { shrink: true } }} />
                    </Grid>
                    <Grid size={{ xs: 6, sm: 2 }}>
                      <TextField type="time" size="small" fullWidth label="Início" value={horaIni} onChange={(e) => setHoraIni(e.target.value)} slotProps={{ inputLabel: { shrink: true } }} />
                    </Grid>
                    <Grid size={{ xs: 6, sm: 2 }}>
                      <TextField type="time" size="small" fullWidth label="Fim" value={horaFim} onChange={(e) => setHoraFim(e.target.value)} slotProps={{ inputLabel: { shrink: true } }} />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 3 }}>
                      <SearchableSelect label="Local (reserva)" value={localEnc} onChange={(e) => setLocalEnc(e.target.value)}>
                        <MenuItem value="">Sala padrão da turma</MenuItem>
                        {locais.map((l) => <MenuItem key={l.id} value={l.id}>{l.nome}</MenuItem>)}
                      </SearchableSelect>
                    </Grid>
                    <Grid size={{ xs: 12, sm: 2 }}>
                      <TextField type="number" size="small" fullWidth label="Semanas" value={repeticoes} onChange={(e) => setRepeticoes(Number(e.target.value))} slotProps={{ htmlInput: { min: 1, max: 20 } }} />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 9 }}>
                      <SearchableSelect<string[]> multiple label="Ativos patrimoniais (opcional)" value={ativosEnc} onChange={(e) => setAtivosEnc(e.target.value)}>
                        {ativos.map((a) => <MenuItem key={a.id} value={a.id}>{a.nome}</MenuItem>)}
                      </SearchableSelect>
                    </Grid>
                    <Grid size={{ xs: 12, sm: 3 }} sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end' }}>
                      <ActionButton title="Agendar" label="Agendar" variant="contained" icon={<AddIcon />} onClick={handleAgendar} disabled={mutations.agendarEncontro.isPending} />
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>

              <Stack spacing={1}>
                {agenda.map((enc) => {
                  const meta = STATUS_ENCONTRO_META[enc.status];
                  return (
                    <Card key={enc.id} variant="outlined" sx={{ p: 1.5, borderRadius: 2 }}>
                      <Stack direction={{ xs: 'column', sm: 'row' }} sx={{ justifyContent: 'space-between', alignItems: { sm: 'center' }, gap: 1 }}>
                        <Box>
                          <Typography variant="body2" sx={{ fontWeight: 600 }}>{enc.titulo}</Typography>
                          <Typography variant="caption" color="text.secondary">
                            {new Date(enc.dataHoraInicioUtc).toLocaleString('pt-BR')} · {TIPO_EVENTO_TURMA_LABELS[enc.tipoEventoTurma]}
                            {enc.eventoCalendarioId ? ' · Vinculado ao Calendário' : ' · Aguardando aprovação no Calendário'}
                          </Typography>
                        </Box>
                        <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                          <Chip size="small" icon={meta.icon} label={meta.label} color={meta.color} />
                          {enc.status === 'AGENDADO' && (
                            <ActionButton title="Cancelar encontro" label="Cancelar" size="small" color="error" variant="outlined" icon={<EventBusyIcon fontSize="small" />}
                              onClick={() => mutations.cancelarEncontro.mutate({ encontroId: enc.id })} />
                          )}
                        </Stack>
                      </Stack>
                    </Card>
                  );
                })}
                {agenda.length === 0 && <Typography variant="body2" color="text.secondary">Nenhum encontro agendado ainda.</Typography>}
              </Stack>
            </Stack>
          )}

          {tab === 'DIARIO' && (
            <Stack spacing={2}>
              <Card variant="outlined" sx={{ borderRadius: 2 }}>
                <CardContent>
                  <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
                    <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>Novo Registro no Diário de Bordo</Typography>
                    {diario.length > 0 && (
                      <ActionButton title="Exportar CSV" label="Exportar CSV" size="small" variant="outlined" icon={<DownloadIcon />}
                        onClick={() => exportarDiarioBordoCsv(turma, diario)} />
                    )}
                  </Stack>
                  <Grid container spacing={2}>
                    <Grid size={{ xs: 12, sm: 3 }}>
                      <TextField type="date" size="small" fullWidth label="Data" value={dataDiario} onChange={(e) => setDataDiario(e.target.value)} slotProps={{ inputLabel: { shrink: true } }} />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 5 }}>
                      <TextField size="small" fullWidth label="Título da atividade *" value={tituloDiario} onChange={(e) => setTituloDiario(e.target.value)} />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 4 }}>
                      <SearchableSelect label="Encontro da agenda (opcional)" value={encontroRef} onChange={(e) => setEncontroRef(e.target.value)}>
                        <MenuItem value="">Atividade extra / avulsa</MenuItem>
                        {agenda.map((e) => <MenuItem key={e.id} value={e.id}>{e.titulo}</MenuItem>)}
                      </SearchableSelect>
                    </Grid>
                    <Grid size={{ xs: 12 }}>
                      <TextField size="small" fullWidth multiline minRows={2} label="Resumo das atividades realizadas *" value={resumoDiario} onChange={(e) => setResumoDiario(e.target.value)} />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <TextField size="small" fullWidth label="Materiais / subsídios utilizados" value={materiaisDiario} onChange={(e) => setMateriaisDiario(e.target.value)} />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <TextField size="small" fullWidth label="Encaminhamentos para próximo encontro" value={encaminhamentos} onChange={(e) => setEncaminhamentos(e.target.value)} />
                    </Grid>
                    <Grid size={{ xs: 12 }}>
                      <TextField size="small" fullWidth label="Observações pastorais restritas (criptografadas — sem confissão/Cân. 983)" value={obsPastoral} onChange={(e) => setObsPastoral(e.target.value)} />
                    </Grid>
                  </Grid>

                  {conteudosPrevistos.length > 0 && (
                    <Box sx={{ mt: 2 }}>
                      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1 }}>
                        Cobertura flexível do itinerário (opcional):
                      </Typography>
                      <Grid container spacing={1}>
                        {conteudosPrevistos.map((c) => c.id ? (
                          <Grid key={c.id} size={{ xs: 12, sm: 6 }}>
                            <SearchableSelect label={`${c.ordem}. ${c.tema}`} value={coberturaMap[c.id] ?? ''}
                              onChange={(e) => setCoberturaMap((prev) => ({ ...prev, [c.id!]: e.target.value as StatusCoberturaConteudo }))}>
                              <MenuItem value="">Não abordado hoje</MenuItem>
                              <MenuItem value="TRABALHADO">Trabalhado</MenuItem>
                              <MenuItem value="ADAPTADO">Adaptado</MenuItem>
                              <MenuItem value="DISPENSADO">Dispensado</MenuItem>
                            </SearchableSelect>
                          </Grid>
                        ) : null)}
                      </Grid>
                    </Box>
                  )}

                  {inscritos.length > 0 && (
                    <Box sx={{ mt: 2 }}>
                      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1 }}>
                        Chamada de presença pastoral (não punitiva):
                      </Typography>
                      <Grid container spacing={1}>
                        {inscritos.map((ins) => (
                          <Grid key={ins.id} size={{ xs: 12, sm: 4 }}>
                            <SearchableSelect<StatusPresencaEncontro> label={ins.catequizandoNome} value={presencaMap[ins.id] ?? 'PRESENTE'}
                              onChange={(e) => setPresencaMap((prev) => ({ ...prev, [ins.id]: e.target.value }))}>
                              {(Object.keys(PRESENCA_LABELS) as StatusPresencaEncontro[]).map((p) => <MenuItem key={p} value={p}>{PRESENCA_LABELS[p]}</MenuItem>)}
                            </SearchableSelect>
                          </Grid>
                        ))}
                      </Grid>
                    </Box>
                  )}

                  <Box sx={{ mt: 2, display: 'flex', justifyContent: 'flex-end' }}>
                    <ActionButton title="Registrar no diário" label="Salvar no Diário" variant="contained" icon={<AddIcon />}
                      onClick={handleRegistrarDiario} disabled={mutations.registrarDiario.isPending} />
                  </Box>
                </CardContent>
              </Card>

              <Stack spacing={1}>
                {diario.map((r) => (
                  <Card key={r.id} variant="outlined" sx={{ p: 1.5, borderRadius: 2 }}>
                    <Typography variant="body2" sx={{ fontWeight: 700 }}>{new Date(`${r.dataAtividade}T12:00:00`).toLocaleDateString('pt-BR')} — {r.tituloAtividade}</Typography>
                    <Typography variant="body2" sx={{ mt: 0.5 }}>{r.resumoAtividades}</Typography>
                    {r.materiaisUtilizados && <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5 }}>Materiais: {r.materiaisUtilizados}</Typography>}
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5 }}>
                      Presenças registradas: {r.presencas.filter((p) => p.statusPresenca !== 'AUSENTE').length}/{r.presencas.length}
                    </Typography>
                  </Card>
                ))}
              </Stack>
            </Stack>
          )}

          {tab === 'CATEQUISTAS' && (
            <Stack spacing={2}>
              {canManageTurma && (
                <Card variant="outlined" sx={{ borderRadius: 2 }}>
                  <CardContent>
                    <Typography variant="subtitle2" sx={{ mb: 1.5, fontWeight: 700 }}>Alocar Catequista (Pastoral da Catequese ou Ministro Catequista)</Typography>
                    <Grid container spacing={2} sx={{ alignItems: 'center' }}>
                      <Grid size={{ xs: 12, sm: 6 }}>
                        <SearchableSelect label="Fiel catequista" value={catequistaFielId} onChange={(e) => setCatequistaFielId(e.target.value)}>
                          {fieis.map((f) => <MenuItem key={f.id} value={f.id}>{f.nome}</MenuItem>)}
                        </SearchableSelect>
                      </Grid>
                      <Grid size={{ xs: 12, sm: 3 }}>
                        <TextField size="small" fullWidth label="Papel na turma" value={papelNaTurma} onChange={(e) => setPapelNaTurma(e.target.value)} />
                      </Grid>
                      <Grid size={{ xs: 12, sm: 3 }}>
                        <ActionButton title="Alocar" label="Alocar" variant="contained" icon={<AddIcon />} onClick={handleAlocarCatequista} disabled={!catequistaFielId} />
                      </Grid>
                    </Grid>
                  </CardContent>
                </Card>
              )}
              <Stack spacing={1}>
                {turma.catequistas.map((c) => (
                  <Card key={c.id} variant="outlined" sx={{ p: 1.5, borderRadius: 2 }}>
                    <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center' }}>
                      <Box>
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>{c.fielNome}</Typography>
                        <Typography variant="caption" color="text.secondary">{QUALIFICACAO_CATEQUISTA_LABELS[c.qualificacao]} · {c.papelNaTurma}</Typography>
                      </Box>
                      {canManageTurma && (
                        <ActionButton title="Remover" label="Remover" size="small" color="error" variant="outlined" icon={<DeleteIcon fontSize="small" />}
                          onClick={() => mutations.removerCatequista.mutate({ turmaId: turma.id, fielId: c.fielId })} />
                      )}
                    </Stack>
                  </Card>
                ))}
                {turma.catequistas.length === 0 && <Typography variant="body2" color="text.secondary">Nenhum catequista alocado ainda.</Typography>}
              </Stack>
            </Stack>
          )}
        </Stack>
      </DialogContent>
      <DialogActions>
        <ActionButton title="Fechar" label="Fechar" icon={<CloseIcon />} onClick={onClose} />
      </DialogActions>
    </Dialog>
  );
};
