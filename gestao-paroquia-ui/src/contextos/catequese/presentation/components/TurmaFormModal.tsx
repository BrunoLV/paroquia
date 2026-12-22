import { useEffect } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Alert, Box, Card, CardContent, Dialog, DialogActions, DialogContent, DialogTitle, Grid, MenuItem, Stack, TextField, Typography } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import SaveIcon from '@mui/icons-material/Save';
import EventIcon from '@mui/icons-material/Event';
import GroupsIcon from '@mui/icons-material/Groups';
import ActionButton from '@/shared/presentation/components/ActionButton';
import SearchableSelect from '@/shared/presentation/components/SearchableSelect';
import { DIALOG_CONTENT_SCROLL_SX } from '@/shared/presentation/theme/dialogStyles';
import { MODALIDADE_LABELS } from '@/shared/utils/statusMeta/catequeseStatus';
import { turmaCatequeseSchema } from '@/contextos/catequese/presentation/schemas/catequeseSchemas';
import type { ItinerarioCatequetico, ModalidadeCatequese, PlanoCatequese, SalvarTurmaPayload, TurmaCatequese } from '@/contextos/catequese/domain/catequese';

interface Props {
  open: boolean;
  editing: TurmaCatequese | null;
  planos: PlanoCatequese[];
  itinerarios: ItinerarioCatequetico[];
  unidades: { id: string; nome: string }[];
  organizacoes: { id: string; nome: string }[];
  locais: { id: string; nome: string }[];
  isPending: boolean;
  onClose: () => void;
  onSave: (payload: SalvarTurmaPayload, id?: string) => Promise<void>;
}

/** Modal unificado de criação/edição de Turma com escolha explícita do modelo pedagógico. */
export const TurmaFormModal = ({
  open, editing, planos, itinerarios, unidades, organizacoes, locais, isPending, onClose, onSave,
}: Props) => {
  const { control, handleSubmit, reset, watch, formState: { errors } } = useForm({
    resolver: zodResolver(turmaCatequeseSchema),
    defaultValues: {
      planoCatequeseId: '',
      itinerarioId: '',
      etapaItinerarioId: '',
      unidadeTerritorialId: '',
      organizacaoId: '',
      localId: '',
      codigo: '',
      nome: '',
      modalidade: 'INFANTIL_EUCARISTIA' as ModalidadeCatequese,
      modeloItinerario: 'IVC_RICA' as const,
      diaSemana: '',
      horarioInicio: '',
      horarioFim: '',
      dataInicio: new Date().toISOString().slice(0, 10),
      dataFimPrevista: '',
      capacidadeVagas: 25,
      status: 'INSCRICOES_ABERTAS' as const,
    },
  });

  const itinerarioSel = watch('itinerarioId');
  const etapaOpcoes = itinerarios.find((i) => i.id === itinerarioSel)?.etapas ?? [];

  useEffect(() => {
    if (!open) return;
    reset({
      planoCatequeseId: editing?.planoCatequeseId ?? planos[0]?.id ?? '',
      itinerarioId: editing?.itinerarioId ?? '',
      etapaItinerarioId: editing?.etapaItinerarioId ?? '',
      unidadeTerritorialId: editing?.unidadeTerritorialId ?? unidades[0]?.id ?? '',
      organizacaoId: editing?.organizacaoId ?? organizacoes[0]?.id ?? '',
      localId: editing?.localId ?? '',
      codigo: editing?.codigo ?? '',
      nome: editing?.nome ?? '',
      modalidade: editing?.modalidade ?? 'INFANTIL_EUCARISTIA',
      modeloItinerario: editing?.modeloItinerario ?? 'IVC_RICA',
      diaSemana: editing?.diaSemana ?? '',
      horarioInicio: editing?.horarioInicio?.slice(0, 5) ?? '',
      horarioFim: editing?.horarioFim?.slice(0, 5) ?? '',
      dataInicio: editing?.dataInicio ?? new Date().toISOString().slice(0, 10),
      dataFimPrevista: editing?.dataFimPrevista ?? '',
      capacidadeVagas: editing?.capacidadeVagas ?? 25,
      status: editing?.status ?? 'INSCRICOES_ABERTAS',
    });
  }, [open, editing, planos, unidades, organizacoes, reset]);

  const submit = handleSubmit(async (values) => {
    await onSave(
      {
        ...values,
        itinerarioId: values.itinerarioId || null,
        etapaItinerarioId: values.etapaItinerarioId || null,
        localId: values.localId || null,
        diaSemana: values.diaSemana || null,
        horarioInicio: values.horarioInicio || null,
        horarioFim: values.horarioFim || null,
        dataFimPrevista: values.dataFimPrevista || null,
      },
      editing?.id,
    );
  });

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>{editing ? 'Editar Turma de Catequese' : 'Nova Turma de Catequese'}</DialogTitle>
      <Box component="form" onSubmit={submit} noValidate>
        <DialogContent dividers sx={DIALOG_CONTENT_SCROLL_SX}>
          <Stack spacing={2.5}>
            <Card variant="outlined" sx={{ borderRadius: 2 }}>
              <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 2 }}>
                  <GroupsIcon color="primary" fontSize="small" />
                  <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'primary.main' }}>Identificação e Modelo Pedagógico</Typography>
                </Stack>
                <Grid container spacing={2}>
                  <Grid size={{ xs: 12, sm: 4 }}>
                    <Controller name="codigo" control={control} render={({ field }) => (
                      <TextField {...field} size="small" fullWidth required label="Código" error={Boolean(errors.codigo)} helperText={errors.codigo?.message} />
                    )} />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 8 }}>
                    <Controller name="nome" control={control} render={({ field }) => (
                      <TextField {...field} size="small" fullWidth required label="Nome da turma" error={Boolean(errors.nome)} helperText={errors.nome?.message} />
                    )} />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Controller name="modalidade" control={control} render={({ field }) => (
                      <SearchableSelect label="Modalidade *" value={field.value} onChange={field.onChange}>
                        {(Object.keys(MODALIDADE_LABELS) as ModalidadeCatequese[]).map((m) => <MenuItem key={m} value={m}>{MODALIDADE_LABELS[m]}</MenuItem>)}
                      </SearchableSelect>
                    )} />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Controller name="modeloItinerario" control={control} render={({ field }) => (
                      <SearchableSelect label="Modelo pedagógico *" value={field.value} onChange={field.onChange}>
                        <MenuItem value="IVC_RICA">IVC / RICA</MenuItem>
                        <MenuItem value="PLANEJAMENTO_PROPRIO">Planejamento Próprio</MenuItem>
                      </SearchableSelect>
                    )} />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Controller name="itinerarioId" control={control} render={({ field }) => (
                      <SearchableSelect label="Itinerário vinculado (opcional)" value={field.value ?? ''} onChange={field.onChange}>
                        <MenuItem value="">Vincular depois (Sem itinerário vinculado)</MenuItem>
                        {itinerarios.map((i) => <MenuItem key={i.id} value={i.id}>{i.nome}</MenuItem>)}
                      </SearchableSelect>
                    )} />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Controller name="etapaItinerarioId" control={control} render={({ field }) => (
                      <SearchableSelect label="Etapa (opcional)" value={field.value ?? ''} onChange={field.onChange} disabled={etapaOpcoes.length === 0}>
                        <MenuItem value="">Todas / Geral</MenuItem>
                        {etapaOpcoes.map((e) => <MenuItem key={e.id ?? e.ordem} value={e.id ?? ''}>{e.ordem}. {e.nome}</MenuItem>)}
                      </SearchableSelect>
                    )} />
                  </Grid>
                </Grid>
                {!itinerarioSel && (
                  <Alert severity="warning" sx={{ mt: 2 }}>
                    Enquanto nenhum itinerário for vinculado, a turma exibirá o indicador <strong>Sem itinerário vinculado</strong>.
                  </Alert>
                )}
              </CardContent>
            </Card>

            <Card variant="outlined" sx={{ borderRadius: 2 }}>
              <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 2 }}>
                  <EventIcon color="primary" fontSize="small" />
                  <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'primary.main' }}>Vínculos, Local e Cronograma</Typography>
                </Stack>
                <Grid container spacing={2}>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Controller name="planoCatequeseId" control={control} render={({ field }) => (
                      <SearchableSelect label="Plano de catequese *" value={field.value} onChange={field.onChange} error={Boolean(errors.planoCatequeseId)} helperText={errors.planoCatequeseId?.message}>
                        {planos.map((p) => <MenuItem key={p.id} value={p.id}>{p.anoReferencia} — {p.titulo}</MenuItem>)}
                      </SearchableSelect>
                    )} />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Controller name="organizacaoId" control={control} render={({ field }) => (
                      <SearchableSelect label="Pastoral responsável *" value={field.value} onChange={field.onChange} error={Boolean(errors.organizacaoId)} helperText={errors.organizacaoId?.message}>
                        {organizacoes.map((o) => <MenuItem key={o.id} value={o.id}>{o.nome}</MenuItem>)}
                      </SearchableSelect>
                    )} />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Controller name="unidadeTerritorialId" control={control} render={({ field }) => (
                      <SearchableSelect label="Comunidade / Matriz *" value={field.value} onChange={field.onChange} error={Boolean(errors.unidadeTerritorialId)} helperText={errors.unidadeTerritorialId?.message}>
                        {unidades.map((u) => <MenuItem key={u.id} value={u.id}>{u.nome}</MenuItem>)}
                      </SearchableSelect>
                    )} />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Controller name="localId" control={control} render={({ field }) => (
                      <SearchableSelect label="Sala padrão (opcional)" value={field.value ?? ''} onChange={field.onChange}>
                        <MenuItem value="">A definir por encontro</MenuItem>
                        {locais.map((l) => <MenuItem key={l.id} value={l.id}>{l.nome}</MenuItem>)}
                      </SearchableSelect>
                    )} />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 4 }}>
                    <Controller name="dataInicio" control={control} render={({ field }) => (
                      <TextField {...field} type="date" size="small" fullWidth required label="Data início" slotProps={{ inputLabel: { shrink: true } }} error={Boolean(errors.dataInicio)} helperText={errors.dataInicio?.message} />
                    )} />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 4 }}>
                    <Controller name="dataFimPrevista" control={control} render={({ field }) => (
                      <TextField {...field} type="date" size="small" fullWidth label="Previsão término" slotProps={{ inputLabel: { shrink: true } }} />
                    )} />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 4 }}>
                    <Controller name="capacidadeVagas" control={control} render={({ field }) => (
                      <TextField {...field} type="number" size="small" fullWidth label="Vagas orientativas" onChange={(e) => field.onChange(Number(e.target.value))} />
                    )} />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 4 }}>
                    <Controller name="diaSemana" control={control} render={({ field }) => (
                      <SearchableSelect label="Dia habitual" value={field.value ?? ''} onChange={field.onChange}>
                        <MenuItem value="">Variável</MenuItem>
                        <MenuItem value="SEGUNDA">Segunda-feira</MenuItem>
                        <MenuItem value="TERCA">Terça-feira</MenuItem>
                        <MenuItem value="QUARTA">Quarta-feira</MenuItem>
                        <MenuItem value="QUINTA">Quinta-feira</MenuItem>
                        <MenuItem value="SEXTA">Sexta-feira</MenuItem>
                        <MenuItem value="SABADO">Sábado</MenuItem>
                        <MenuItem value="DOMINGO">Domingo</MenuItem>
                      </SearchableSelect>
                    )} />
                  </Grid>
                  <Grid size={{ xs: 6, sm: 2 }}>
                    <Controller name="horarioInicio" control={control} render={({ field }) => (
                      <TextField {...field} type="time" size="small" fullWidth label="Início" slotProps={{ inputLabel: { shrink: true } }} />
                    )} />
                  </Grid>
                  <Grid size={{ xs: 6, sm: 2 }}>
                    <Controller name="horarioFim" control={control} render={({ field }) => (
                      <TextField {...field} type="time" size="small" fullWidth label="Fim" slotProps={{ inputLabel: { shrink: true } }} />
                    )} />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 4 }}>
                    <Controller name="status" control={control} render={({ field }) => (
                      <SearchableSelect label="Status" value={field.value} onChange={field.onChange}>
                        <MenuItem value="PLANEJADA">Planejada</MenuItem>
                        <MenuItem value="INSCRICOES_ABERTAS">Inscrições abertas</MenuItem>
                        <MenuItem value="EM_ANDAMENTO">Em andamento</MenuItem>
                        <MenuItem value="CONCLUIDA">Concluída</MenuItem>
                        <MenuItem value="CANCELADA">Cancelada</MenuItem>
                      </SearchableSelect>
                    )} />
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </Stack>
        </DialogContent>
        <DialogActions>
          <ActionButton title="Cancelar" icon={<CloseIcon />} color="secondary" onClick={onClose} />
          <ActionButton title="Salvar turma" label="Salvar" type="submit" icon={<SaveIcon />} disabled={isPending} />
        </DialogActions>
      </Box>
    </Dialog>
  );
};
