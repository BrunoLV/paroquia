import { useEffect, useState } from 'react';
import { Alert, Box, Card, CardContent, Chip, Dialog, DialogActions, DialogContent, DialogTitle, Divider, Grid, MenuItem, Stack, Tab, Tabs, TextField, Typography } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import AddIcon from '@mui/icons-material/Add';
import BadgeIcon from '@mui/icons-material/Badge';
import CategoryIcon from '@mui/icons-material/Category';
import ChurchIcon from '@mui/icons-material/Church';
import DownloadIcon from '@mui/icons-material/Download';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import EditNoteIcon from '@mui/icons-material/EditNote';
import EventIcon from '@mui/icons-material/Event';
import EventAvailableIcon from '@mui/icons-material/EventAvailable';
import EventBusyIcon from '@mui/icons-material/EventBusy';
import GroupsIcon from '@mui/icons-material/Groups';
import MenuBookIcon from '@mui/icons-material/MenuBook';
import SaveIcon from '@mui/icons-material/Save';
import ScheduleIcon from '@mui/icons-material/Schedule';
import ActionButton from '@/shared/presentation/components/ActionButton';
import { InfoField } from '@/shared/presentation/components/InfoField';
import SearchableSelect from '@/shared/presentation/components/SearchableSelect';
import StatusIcon from '@/shared/presentation/components/StatusIcon';
import { DIALOG_CONTENT_SCROLL_SX } from '@/shared/presentation/theme/dialogStyles';
import { useNotification } from '@/shared/presentation/context/NotificationContext';
import { extractErrorMessage } from '@/shared/utils/errorUtils';
import { useAgendaTurma, useCatequeseMutations, useDiarioBordo, useInscricoesCatequese } from '@/contextos/catequese/presentation/hooks/useCatequese';
import { exportarDiarioBordoCsv } from '@/contextos/catequese/presentation/utils/catequeseExport';
import {
  MODALIDADE_LABELS,
  MODELO_ITINERARIO_META,
  PRESENCA_LABELS,
  QUALIFICACAO_CATEQUISTA_LABELS,
  STATUS_ENCONTRO_META,
  STATUS_TURMA_META,
  TIPO_EVENTO_TURMA_LABELS,
} from '@/shared/utils/statusMeta/catequeseStatus';
import type {
  ItinerarioCatequetico,
  StatusCoberturaConteudo,
  StatusPresencaEncontro,
  TipoEventoTurma,
  TurmaCatequese,
} from '@/contextos/catequese/domain/catequese';

export type TurmaWorkspaceTab = 'DETALHES' | 'AGENDA' | 'DIARIO' | 'CATEQUISTAS';

interface Props {
  turma: TurmaCatequese | null;
  initialTab?: TurmaWorkspaceTab;
  itinerarios: ItinerarioCatequetico[];
  locais: { id: string; nome: string }[];
  ativos: { id: string; nome: string }[];
  fieis: { id: string; nome: string }[];
  canManageTurma: boolean;
  onEditar?: (t: TurmaCatequese) => void;
  onClose: () => void;
}

/** Workspace da turma: Detalhes (somente leitura), Agenda Vinculada (/calendario), Diário de Bordo e Catequistas. */
export const TurmaWorkspaceModal = ({
  turma, initialTab = 'DETALHES', itinerarios, locais, ativos, fieis, canManageTurma, onEditar, onClose,
}: Props) => {
  const { showSuccess, showError } = useNotification();
  const [tab, setTab] = useState<TurmaWorkspaceTab>(initialTab);
  const mutations = useCatequeseMutations();

  useEffect(() => {
    if (turma) setTab(initialTab);
  }, [turma, initialTab]);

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
  const [coberturaMap, setCoberturaMap] = useState<Record<string, StatusCoberturaConteudo | 'NAO_ABORDADO'>>({});
  const [presencaMap, setPresencaMap] = useState<Record<string, StatusPresencaEncontro>>({});

  const [catequistaFielId, setCatequistaFielId] = useState('');
  const [papelNaTurma, setPapelNaTurma] = useState('CATEQUISTA');

  if (!turma) return null;

  const itinerarioTurma = itinerarios.find((i) => i.id === turma.itinerarioId);
  const conteudosPrevistos = itinerarioTurma?.etapas.flatMap((e) =>
    e.conteudos.map((c) => ({ ...c, etapaOrdem: e.ordem })),
  ) ?? [];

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
        .filter(([, status]) => Boolean(status) && status !== 'NAO_ABORDADO')
        .map(([encontroConteudoId, statusCobertura]) => ({
          encontroConteudoId,
          statusCobertura: statusCobertura as StatusCoberturaConteudo,
        }));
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
        <Stack spacing={2.5}>
          {turma.semItinerarioVinculado && (
            <Alert severity="warning">Esta turma ainda está marcada como <strong>Sem itinerário vinculado</strong>. Vincule na edição da turma quando definido.</Alert>
          )}
          <Tabs value={tab} onChange={(_, v: TurmaWorkspaceTab) => setTab(v)} variant="scrollable" scrollButtons="auto">
            <Tab value="DETALHES" label="Detalhes" />
            <Tab value="AGENDA" label={`Agenda Vinculada (${agenda.length})`} />
            <Tab value="DIARIO" label={`Diário de Bordo (${diario.length})`} />
            <Tab value="CATEQUISTAS" label={`Catequistas (${turma.catequistas.length})`} />
          </Tabs>

          {tab === 'DETALHES' && (
            <Stack spacing={2.5}>
              <Card variant="outlined" sx={{ borderRadius: 2 }}>
                <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                  <Stack direction="row" spacing={1} sx={{ alignItems: 'center', justifyContent: 'space-between', mb: 2, flexWrap: 'wrap', gap: 1 }}>
                    <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'primary.main' }}>{turma.nome}</Typography>
                    <Stack direction="row" spacing={1}>
                      <StatusIcon {...MODELO_ITINERARIO_META[turma.modeloItinerario]} />
                      <StatusIcon {...STATUS_TURMA_META[turma.status]} />
                    </Stack>
                  </Stack>
                  <Grid container spacing={2}>
                    <Grid size={{ xs: 12, sm: 4 }}><InfoField label="Código" icon={<BadgeIcon fontSize="inherit" />} value={turma.codigo} /></Grid>
                    <Grid size={{ xs: 12, sm: 4 }}><InfoField label="Modalidade" icon={<CategoryIcon fontSize="inherit" />} value={MODALIDADE_LABELS[turma.modalidade]} /></Grid>
                    <Grid size={{ xs: 12, sm: 4 }}><InfoField label="Comunidade" icon={<ChurchIcon fontSize="inherit" />} value={turma.unidadeTerritorialNome} /></Grid>
                    <Grid size={{ xs: 12, sm: 6 }}><InfoField label="Itinerário vinculado" icon={<MenuBookIcon fontSize="inherit" />} value={turma.itinerarioNome ?? 'Sem itinerário vinculado'} /></Grid>
                    <Grid size={{ xs: 12, sm: 6 }}><InfoField label="Inscritos / Vagas orientativas" icon={<GroupsIcon fontSize="inherit" />} value={`${turma.totalInscritosAtivos} / ${turma.capacidadeVagas}`} /></Grid>
                    <Grid size={{ xs: 12, sm: 4 }}><InfoField label="Dia habitual" icon={<EventIcon fontSize="inherit" />} value={turma.diaSemana || 'Variável'} /></Grid>
                    <Grid size={{ xs: 12, sm: 4 }}><InfoField label="Horário" icon={<ScheduleIcon fontSize="inherit" />} value={turma.horarioInicio ? `${turma.horarioInicio.slice(0, 5)} – ${turma.horarioFim?.slice(0, 5) ?? ''}` : 'A definir'} /></Grid>
                    <Grid size={{ xs: 12, sm: 4 }}><InfoField label="Início" icon={<EventAvailableIcon fontSize="inherit" />} value={new Date(`${turma.dataInicio}T12:00:00`).toLocaleDateString('pt-BR')} /></Grid>
                  </Grid>
                </CardContent>
              </Card>
              <Card variant="outlined" sx={{ borderRadius: 2 }}>
                <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                  <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 2 }}>
                    <GroupsIcon color="primary" fontSize="small" />
                    <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'primary.main' }}>
                      Catequistas alocados ({turma.catequistas.length})
                    </Typography>
                  </Stack>
                  <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', gap: 1 }}>
                    {turma.catequistas.map((c) => (
                      <Chip key={c.id} size="small" variant="outlined" label={`${c.fielNome} (${QUALIFICACAO_CATEQUISTA_LABELS[c.qualificacao]})`} />
                    ))}
                    {turma.catequistas.length === 0 && <Typography variant="body2" color="text.secondary">Nenhum catequista alocado.</Typography>}
                  </Stack>
                </CardContent>
              </Card>
            </Stack>
          )}

          {tab === 'AGENDA' && (
            <Stack spacing={2.5}>
              <Card variant="outlined" sx={{ borderRadius: 2 }}>
                <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                  <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 2 }}>
                    <EventIcon color="primary" fontSize="small" />
                    <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'primary.main' }}>
                      Agendar Encontro / Evento (sincroniza com /calendario e /reservas)
                    </Typography>
                  </Stack>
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
                      <ActionButton title="Agendar" icon={<AddIcon />} onClick={handleAgendar} disabled={mutations.agendarEncontro.isPending} />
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
            <Stack spacing={2.5}>
              <Card variant="outlined" sx={{ borderRadius: 2 }}>
                <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                  <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                    <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                      <EditNoteIcon color="primary" fontSize="small" />
                      <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'primary.main' }}>Novo Registro no Diário de Bordo</Typography>
                    </Stack>
                    {diario.length > 0 && (
                      <ActionButton title="Exportar CSV" size="small" variant="outlined" icon={<DownloadIcon />}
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
                    <>
                      <Divider sx={{ my: 2.5 }} />
                      <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 2 }}>
                        <MenuBookIcon color="primary" fontSize="small" />
                        <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'primary.main' }}>
                          Cobertura flexível do itinerário (opcional)
                        </Typography>
                      </Stack>
                      <Grid container spacing={2}>
                        {conteudosPrevistos.map((c) => c.id ? (
                          <Grid key={c.id} size={{ xs: 12, sm: 6 }}>
                            <SearchableSelect
                              label={`Etapa ${c.etapaOrdem} · ${c.ordem}. ${c.tema}`}
                              value={coberturaMap[c.id] ?? 'NAO_ABORDADO'}
                              onChange={(e) => setCoberturaMap((prev) => ({
                                ...prev,
                                [c.id!]: e.target.value as StatusCoberturaConteudo | 'NAO_ABORDADO',
                              }))}
                            >
                              <MenuItem value="NAO_ABORDADO">Não abordado hoje</MenuItem>
                              <MenuItem value="TRABALHADO">Trabalhado</MenuItem>
                              <MenuItem value="ADAPTADO">Adaptado</MenuItem>
                              <MenuItem value="DISPENSADO">Dispensado</MenuItem>
                            </SearchableSelect>
                          </Grid>
                        ) : null)}
                      </Grid>
                    </>
                  )}

                  {inscritos.length > 0 && (
                    <>
                      <Divider sx={{ my: 2.5 }} />
                      <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 2 }}>
                        <GroupsIcon color="primary" fontSize="small" />
                        <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'primary.main' }}>
                          Chamada de presença pastoral (não punitiva)
                        </Typography>
                      </Stack>
                      <Grid container spacing={2}>
                        {inscritos.map((ins) => (
                          <Grid key={ins.id} size={{ xs: 12, sm: 4 }}>
                            <SearchableSelect<StatusPresencaEncontro> label={ins.catequizandoNome} value={presencaMap[ins.id] ?? 'PRESENTE'}
                              onChange={(e) => setPresencaMap((prev) => ({ ...prev, [ins.id]: e.target.value }))}>
                              {(Object.keys(PRESENCA_LABELS) as StatusPresencaEncontro[]).map((p) => <MenuItem key={p} value={p}>{PRESENCA_LABELS[p]}</MenuItem>)}
                            </SearchableSelect>
                          </Grid>
                        ))}
                      </Grid>
                    </>
                  )}

                  <Divider sx={{ my: 2 }} />
                  <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                    <ActionButton title="Salvar no Diário" icon={<SaveIcon />}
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
            <Stack spacing={2.5}>
              {canManageTurma && (
                <Card variant="outlined" sx={{ borderRadius: 2 }}>
                  <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                    <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 2 }}>
                      <GroupsIcon color="primary" fontSize="small" />
                      <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'primary.main' }}>
                        Alocar Catequista (Pastoral da Catequese ou Ministro Catequista)
                      </Typography>
                    </Stack>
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
                        <ActionButton title="Alocar" icon={<AddIcon />} onClick={handleAlocarCatequista} disabled={!catequistaFielId} />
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
                        <ActionButton title="Remover" size="small" color="error" variant="outlined" icon={<DeleteIcon fontSize="small" />}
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
        <ActionButton title="Fechar" color="secondary" icon={<CloseIcon />} onClick={onClose} />
        {canManageTurma && onEditar && (
          <ActionButton title="Editar turma" label="Editar" variant="outlined" color="primary" icon={<EditIcon />} onClick={() => { onClose(); onEditar(turma); }} />
        )}
      </DialogActions>
    </Dialog>
  );
};
