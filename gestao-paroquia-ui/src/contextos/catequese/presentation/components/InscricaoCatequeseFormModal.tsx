import { useEffect, useMemo, useRef } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Alert, Box, Card, CardContent, Checkbox, Dialog, DialogActions, DialogContent, DialogTitle, FormControlLabel, Grid, MenuItem, Stack, TextField, Typography } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import EditIcon from '@mui/icons-material/Edit';
import MenuBookIcon from '@mui/icons-material/MenuBook';
import PersonIcon from '@mui/icons-material/Person';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import SaveIcon from '@mui/icons-material/Save';
import ShieldIcon from '@mui/icons-material/Shield';
import ActionButton from '@/shared/presentation/components/ActionButton';
import SearchableSelect from '@/shared/presentation/components/SearchableSelect';
import { DIALOG_CONTENT_SCROLL_SX } from '@/shared/presentation/theme/dialogStyles';
import { CONDICAO_CATECUMENAL_LABELS, MODALIDADE_LABELS } from '@/shared/utils/statusMeta/catequeseStatus';
import { motivoInelegibilidadeSacramental } from '@/contextos/catequese/domain/elegibilidadeInscricao';
import { inscricaoCatequeseSchema } from '@/contextos/catequese/presentation/schemas/catequeseSchemas';
import type { CondicaoCatecumenal, CriarInscricaoPayload, ModalidadeCatequese, TurmaCatequese } from '@/contextos/catequese/domain/catequese';

/** Dados do cadastro do fiel (fonte primária) usados apenas para pré-preencher a inscrição; correções civis são feitas no módulo fiel. */
export interface FielOrigemCatequese {
  id: string;
  unidadeTerritorialId?: string | null;
  responsavelNome?: string | null;
  responsavelCpf?: string | null;
  jaBatizado?: boolean;
  jaFezPrimeiraEucaristia?: boolean;
  jaCrismado?: boolean;
}

interface Props {
  open: boolean;
  fieis: { id: string; nome: string; dataNascimento?: string | null }[];
  turmas: TurmaCatequese[];
  unidades: { id: string; nome: string }[];
  isPending: boolean;
  canCadastrarFiel?: boolean;
  onNovoFiel?: () => void;
  /** Id do fiel recém-salvo no módulo fiel, a selecionar. */
  selecionarFielId?: string | null;
  /** Cadastro do fiel selecionado; pré-preenche responsável, sacramentos e comunidade para confirmação. */
  fielOrigem?: FielOrigemCatequese | null;
  onFielSelecionado?: (fielId: string | null) => void;
  onEditarFiel?: (fielId: string) => void;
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
export const InscricaoCatequeseFormModal = ({
  open,
  fieis,
  turmas,
  unidades,
  isPending,
  canCadastrarFiel = false,
  onNovoFiel,
  selecionarFielId = null,
  fielOrigem = null,
  onFielSelecionado,
  onEditarFiel,
  onClose,
  onSave,
}: Props) => {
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

  const wasOpenRef = useRef(false);
  const fielId = watch('catequizandoFielId');
  const turmaId = watch('turmaId');
  const menorDe18 = useMemo(
    () => calcularMenor(fieis.find((f) => f.id === fielId)?.dataNascimento),
    [fieis, fielId],
  );
  const [modalidade, jaBatizado, jaFezPrimeiraEucaristia, jaCrismado] = watch(
    ['modalidade', 'jaBatizado', 'jaFezPrimeiraEucaristia', 'jaCrismado'],
  );
  // Bloqueia a inscrição (e explica) quando o fiel já recebeu os sacramentos a que a catequese se destina; o backend reforça a regra.
  const motivoInelegivel = fielId
    ? motivoInelegibilidadeSacramental(modalidade, { jaBatizado, jaFezPrimeiraEucaristia, jaCrismado })
    : null;
  const turmaSelecionada = turmas.find((t) => t.id === turmaId);
  const turmaIniciada = turmaSelecionada?.status === 'EM_ANDAMENTO';

  useEffect(() => {
    setValue('menorDe18', menorDe18);
  }, [menorDe18, setValue]);

  useEffect(() => {
    // Reinicia ao abrir E ao fechar: cancelar nunca deixa rastro (campos, erros, fiel) para a próxima inscrição.
    if (wasOpenRef.current === open) return;
    wasOpenRef.current = open;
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

  useEffect(() => {
    if (open && selecionarFielId) setValue('catequizandoFielId', selecionarFielId, { shouldValidate: true });
  }, [open, selecionarFielId, setValue]);

  useEffect(() => {
    if (open) onFielSelecionado?.(fielId || null);
  }, [open, fielId, onFielSelecionado]);

  const origemId = fielOrigem?.id ?? null;
  const origemUnidade = fielOrigem?.unidadeTerritorialId ?? null;
  const origemRespNome = fielOrigem?.responsavelNome ?? '';
  const origemRespCpf = fielOrigem?.responsavelCpf ?? '';
  const origemBatizado = Boolean(fielOrigem?.jaBatizado);
  const origemEucaristia = Boolean(fielOrigem?.jaFezPrimeiraEucaristia);
  const origemCrismado = Boolean(fielOrigem?.jaCrismado);

  // O cadastro do fiel é a fonte primária: sempre que ele (re)carrega, a inscrição é pré-preenchida para confirmação.
  useEffect(() => {
    if (!open || !origemId || origemId !== fielId) return;
    if (origemUnidade) setValue('unidadeTerritorialId', origemUnidade);
    setValue('responsavelNome', origemRespNome);
    setValue('responsavelCpf', origemRespCpf);
    setValue('jaBatizado', origemBatizado);
    setValue('jaFezPrimeiraEucaristia', origemEucaristia);
    setValue('jaCrismado', origemCrismado);
  }, [open, origemId, fielId, origemUnidade, origemRespNome, origemRespCpf, origemBatizado, origemEucaristia, origemCrismado, setValue]);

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
                <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 2 }}>
                  <PersonIcon color="primary" fontSize="small" />
                  <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'primary.main' }}>
                    Catequizando e Enturmação
                  </Typography>
                </Stack>
                <Grid container spacing={2}>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Controller name="catequizandoFielId" control={control} render={({ field }) => (
                      <SearchableSelect label="Fiel catequizando *" value={field.value} onChange={field.onChange} error={Boolean(errors.catequizandoFielId)} helperText={errors.catequizandoFielId?.message}>
                        {fieis.map((f) => <MenuItem key={f.id} value={f.id}>{f.nome}</MenuItem>)}
                      </SearchableSelect>
                    )} />
                    {fielOrigem && (
                      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.75 }}>
                        Responsável, sacramentos e comunidade vieram do cadastro do fiel. Confirme-os aqui; para corrigir dados civis, use o cadastro do fiel.
                      </Typography>
                    )}
                    {canCadastrarFiel && onNovoFiel ? (
                      <Stack direction="row" spacing={1} sx={{ mt: 1 }}>
                        <ActionButton
                          title="Cadastrar novo fiel"
                          label="Cadastrar novo fiel"
                          variant="outlined"
                          color="primary"
                          size="small"
                          icon={<PersonAddIcon />}
                          onClick={onNovoFiel}
                        />
                        {fielId && onEditarFiel && (
                          <ActionButton
                            title="Editar cadastro do fiel"
                            label="Editar cadastro do fiel"
                            variant="outlined"
                            color="primary"
                            size="small"
                            icon={<EditIcon />}
                            onClick={() => onEditarFiel(fielId)}
                          />
                        )}
                      </Stack>
                    ) : (
                      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.75 }}>
                        Fiel não encontrado? Solicite o cadastro civil no módulo Fiéis à Secretaria Paroquial ou Pároco (LGPD).
                      </Typography>
                    )}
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

                {motivoInelegivel && (
                  <Alert severity="error" sx={{ mt: 2 }} role="alert">
                    {motivoInelegivel} Ajuste a modalidade ou corrija o cadastro do fiel, se o dado estiver incorreto.
                  </Alert>
                )}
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
                <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 2 }}>
                  <MenuBookIcon color="primary" fontSize="small" />
                  <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'primary.main' }}>
                    Situação Sacramental Prévia
                  </Typography>
                </Stack>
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
                <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 2 }}>
                  <ShieldIcon color="primary" fontSize="small" />
                  <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'primary.main' }}>
                    LGPD, Acessibilidade e Gratuidade (Cân. 848 / Art. 14)
                  </Typography>
                </Stack>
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
          <ActionButton title="Salvar inscrição" label="Inscrever" type="submit" variant="contained" icon={<SaveIcon />} disabled={isPending || Boolean(motivoInelegivel)} />
        </DialogActions>
      </Box>
    </Dialog>
  );
};
