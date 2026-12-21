import { useEffect, useMemo } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Alert, Box, Card, CardContent, Checkbox, Dialog, DialogActions, DialogContent, DialogTitle, FormControlLabel, Grid, MenuItem, Stack, TextField, Typography } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import SaveIcon from '@mui/icons-material/Save';
import ActionButton from '@/shared/presentation/components/ActionButton';
import SearchableSelect from '@/shared/presentation/components/SearchableSelect';
import { DIALOG_CONTENT_SCROLL_SX } from '@/shared/presentation/theme/dialogStyles';
import { CONDICAO_CATECUMENAL_LABELS, MODALIDADE_LABELS } from '@/shared/utils/statusMeta/catequeseStatus';
import { inscricaoCatequeseSchema } from '@/contextos/catequese/presentation/schemas/catequeseSchemas';
import type { CondicaoCatecumenal, CriarInscricaoPayload, ModalidadeCatequese, TurmaCatequese } from '@/contextos/catequese/domain/catequese';

interface Props {
  open: boolean;
  fieis: { id: string; nome: string; dataNascimento?: string | null }[];
  turmas: TurmaCatequese[];
  unidades: { id: string; nome: string }[];
  isPending: boolean;
  onClose: () => void;
  onSave: (payload: CriarInscricaoPayload) => Promise<void>;
}

const calcularMenor = (dataNasc?: string | null): boolean => {
  if (!dataNasc) return false;
  const nasc = new Date(`${dataNasc}T12:00:00`);
  const hoje = new Date();
  let idade = hoje.getFullYear() - nasc.getFullYear();
  const mes = hoje.getMonth() - nasc.getMonth();
  if (mes < 0 || (mes === 0 && hoje.getDate() < nasc.getDate())) idade--;
  return idade < 18;
};

/** Modal de inscrição vinculado a Fiel existente com salvaguarda LGPD Art. 14 e aviso de admissão tardia. */
export const InscricaoCatequeseFormModal = ({ open, fieis, turmas, unidades, isPending, onClose, onSave }: Props) => {
  const { control, handleSubmit, reset, watch, setValue, formState: { errors } } = useForm({
    resolver: zodResolver(inscricaoCatequeseSchema),
    defaultValues: {
      turmaId: '',
      catequizandoFielId: '',
      modalidade: 'INFANTIL_EUCARISTIA' as ModalidadeCatequese,
      unidadeTerritorialId: '',
      dataInscricao: new Date().toISOString().slice(0, 10),
      jaBatizado: false,
      jaFezPrimeiraEucaristia: false,
      jaCrismado: false,
      condicaoCatecumenal: 'BATIZADO_EM_INICIACAO' as CondicaoCatecumenal,
      paroquiaBatismo: '',
      dioceseBatismo: '',
      responsavelNome: '',
      responsavelCpf: '',
      parentescoResponsavel: '',
      consentimentoLgpdAceito: false,
      necessidadeAdaptacaoPedagogica: '',
      observacaoAcompanhamento: '',
      motivoAdmissaoTardia: '',
      menorDe18: false,
    },
  });

  const fielId = watch('catequizandoFielId');
  const turmaId = watch('turmaId');
  const menorDe18 = useMemo(() => calcularMenor(fieis.find((f) => f.id === fielId)?.dataNascimento), [fieis, fielId]);
  const turmaSelecionada = turmas.find((t) => t.id === turmaId);
  const turmaIniciada = turmaSelecionada?.status === 'EM_ANDAMENTO';

  useEffect(() => {
    setValue('menorDe18', menorDe18);
  }, [menorDe18, setValue]);

  useEffect(() => {
    if (!open) return;
    reset({
      turmaId: '',
      catequizandoFielId: '',
      modalidade: 'INFANTIL_EUCARISTIA',
      unidadeTerritorialId: unidades[0]?.id ?? '',
      dataInscricao: new Date().toISOString().slice(0, 10),
      jaBatizado: false,
      jaFezPrimeiraEucaristia: false,
      jaCrismado: false,
      condicaoCatecumenal: 'BATIZADO_EM_INICIACAO',
      paroquiaBatismo: '',
      dioceseBatismo: '',
      responsavelNome: '',
      responsavelCpf: '',
      parentescoResponsavel: '',
      consentimentoLgpdAceito: false,
      necessidadeAdaptacaoPedagogica: '',
      observacaoAcompanhamento: '',
      motivoAdmissaoTardia: '',
      menorDe18: false,
    });
  }, [open, unidades, reset]);

  const submit = handleSubmit(async (values) => {
    const { menorDe18: _, ...rest } = values;
    await onSave({ ...rest, turmaId: rest.turmaId || null });
  });

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>Nova Inscrição de Catequese</DialogTitle>
      <Box component="form" onSubmit={submit} noValidate>
        <DialogContent dividers sx={DIALOG_CONTENT_SCROLL_SX}>
          <Stack spacing={2.5}>
            <Card variant="outlined" sx={{ borderRadius: 2 }}>
              <CardContent>
                <Typography variant="subtitle2" sx={{ mb: 2, fontWeight: 700 }}>Catequizando e Enturmação</Typography>
                <Grid container spacing={2}>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Controller name="catequizandoFielId" control={control} render={({ field }) => (
                      <SearchableSelect label="Fiel catequizando *" value={field.value} onChange={field.onChange} error={Boolean(errors.catequizandoFielId)} helperText={errors.catequizandoFielId?.message}>
                        {fieis.map((f) => <MenuItem key={f.id} value={f.id}>{f.nome}</MenuItem>)}
                      </SearchableSelect>
                    )} />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Controller name="turmaId" control={control} render={({ field }) => (
                      <SearchableSelect label="Turma (opcional — vazio = Fila de espera)" value={field.value ?? ''} onChange={field.onChange}>
                        <MenuItem value="">Fila de espera</MenuItem>
                        {turmas.map((t) => <MenuItem key={t.id} value={t.id}>{t.nome} ({t.status === 'EM_ANDAMENTO' ? 'Iniciada' : t.codigo})</MenuItem>)}
                      </SearchableSelect>
                    )} />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 4 }}>
                    <Controller name="modalidade" control={control} render={({ field }) => (
                      <SearchableSelect label="Modalidade *" value={field.value} onChange={field.onChange}>
                        {(Object.keys(MODALIDADE_LABELS) as ModalidadeCatequese[]).map((m) => <MenuItem key={m} value={m}>{MODALIDADE_LABELS[m]}</MenuItem>)}
                      </SearchableSelect>
                    )} />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 4 }}>
                    <Controller name="unidadeTerritorialId" control={control} render={({ field }) => (
                      <SearchableSelect label="Comunidade *" value={field.value} onChange={field.onChange}>
                        {unidades.map((u) => <MenuItem key={u.id} value={u.id}>{u.nome}</MenuItem>)}
                      </SearchableSelect>
                    )} />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 4 }}>
                    <Controller name="dataInscricao" control={control} render={({ field }) => (
                      <TextField {...field} type="date" size="small" fullWidth required label="Data inscrição" slotProps={{ inputLabel: { shrink: true } }} />
                    )} />
                  </Grid>
                </Grid>

                {turmaIniciada && (
                  <Alert severity="info" sx={{ mt: 2 }}>
                    Esta turma já está <strong>em andamento</strong>. A inscrição não será bloqueada: entrará como <strong>Discernimento de Admissão Tardia</strong> para avaliação entre catequistas, coordenador, Pároco e família.
                  </Alert>
                )}
                {turmaIniciada && (
                  <Box sx={{ mt: 2 }}>
                    <Controller name="motivoAdmissaoTardia" control={control} render={({ field }) => (
                      <TextField {...field} size="small" fullWidth multiline minRows={2} label="Contexto da família para admissão tardia" />
                    )} />
                  </Box>
                )}
              </CardContent>
            </Card>

            <Card variant="outlined" sx={{ borderRadius: 2 }}>
              <CardContent>
                <Typography variant="subtitle2" sx={{ mb: 1.5, fontWeight: 700 }}>Situação Sacramental Prévia</Typography>
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ mb: 1.5 }}>
                  <Controller name="jaBatizado" control={control} render={({ field }) => (
                    <FormControlLabel control={<Checkbox checked={field.value} onChange={(_, v) => field.onChange(v)} />} label="Já batizado" />
                  )} />
                  <Controller name="jaFezPrimeiraEucaristia" control={control} render={({ field }) => (
                    <FormControlLabel control={<Checkbox checked={field.value} onChange={(_, v) => field.onChange(v)} />} label="Já fez 1ª Eucaristia" />
                  )} />
                  <Controller name="jaCrismado" control={control} render={({ field }) => (
                    <FormControlLabel control={<Checkbox checked={field.value} onChange={(_, v) => field.onChange(v)} />} label="Já crismado" />
                  )} />
                </Stack>
                <Grid container spacing={2}>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Controller name="condicaoCatecumenal" control={control} render={({ field }) => (
                      <SearchableSelect label="Condição catecumenal" value={field.value} onChange={field.onChange}>
                        {(Object.keys(CONDICAO_CATECUMENAL_LABELS) as CondicaoCatecumenal[]).map((c) => <MenuItem key={c} value={c}>{CONDICAO_CATECUMENAL_LABELS[c]}</MenuItem>)}
                      </SearchableSelect>
                    )} />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Controller name="paroquiaBatismo" control={control} render={({ field }) => (
                      <TextField {...field} size="small" fullWidth label="Paróquia do Batismo (se externo)" />
                    )} />
                  </Grid>
                </Grid>
              </CardContent>
            </Card>

            <Card variant="outlined" sx={{ borderRadius: 2 }}>
              <CardContent>
                <Typography variant="subtitle2" sx={{ mb: 1.5, fontWeight: 700 }}>LGPD, Acessibilidade e Gratuidade (Cân. 848 / Art. 14)</Typography>
                {menorDe18 && (
                  <Alert severity="warning" sx={{ mb: 2 }}>
                    Catequizando menor de 18 anos detectado: nome e CPF válido do responsável legal são obrigatórios (LGPD Art. 14 § 1º).
                  </Alert>
                )}
                <Grid container spacing={2}>
                  <Grid size={{ xs: 12, sm: 5 }}>
                    <Controller name="responsavelNome" control={control} render={({ field }) => (
                      <TextField {...field} size="small" fullWidth label={menorDe18 ? 'Nome do responsável *' : 'Responsável (opcional)'} error={Boolean(errors.responsavelNome)} helperText={errors.responsavelNome?.message} />
                    )} />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 4 }}>
                    <Controller name="responsavelCpf" control={control} render={({ field }) => (
                      <TextField {...field} size="small" fullWidth label={menorDe18 ? 'CPF do responsável *' : 'CPF do responsável'} error={Boolean(errors.responsavelCpf)} helperText={errors.responsavelCpf?.message} />
                    )} />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 3 }}>
                    <Controller name="parentescoResponsavel" control={control} render={({ field }) => (
                      <TextField {...field} size="small" fullWidth label="Parentesco" />
                    )} />
                  </Grid>
                  <Grid size={{ xs: 12 }}>
                    <Controller name="necessidadeAdaptacaoPedagogica" control={control} render={({ field }) => (
                      <TextField {...field} size="small" fullWidth label="Adaptação pedagógica / acessibilidade (Cân. 777, 4º — sem diagnóstico médico)" />
                    )} />
                  </Grid>
                  <Grid size={{ xs: 12 }}>
                    <Controller name="consentimentoLgpdAceito" control={control} render={({ field }) => (
                      <FormControlLabel
                        control={<Checkbox checked={field.value} onChange={(_, v) => field.onChange(v)} />}
                        label="Declaro aceite específico LGPD para tratamento de dados desta inscrição catequética *"
                      />
                    )} />
                    {errors.consentimentoLgpdAceito && (
                      <Typography variant="caption" color="error" sx={{ display: 'block' }}>{errors.consentimentoLgpdAceito.message}</Typography>
                    )}
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </Stack>
        </DialogContent>
        <DialogActions>
          <ActionButton title="Cancelar" icon={<CloseIcon />} color="secondary" onClick={onClose} />
          <ActionButton title="Salvar inscrição" label="Inscrever" type="submit" variant="contained" icon={<SaveIcon />} disabled={isPending} />
        </DialogActions>
      </Box>
    </Dialog>
  );
};
