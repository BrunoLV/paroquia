import { useEffect, useRef } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Alert,
  Card,
  CardContent,
  Checkbox,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  Grid,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import SaveIcon from '@mui/icons-material/Save';
import PersonIcon from '@mui/icons-material/Person';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import EditIcon from '@mui/icons-material/Edit';
import VolunteerActivismIcon from '@mui/icons-material/VolunteerActivism';
import PrivacyTipIcon from '@mui/icons-material/PrivacyTip';
import ActionButton from '@/shared/presentation/components/ActionButton';
import SearchableAutocomplete from '@/shared/presentation/components/SearchableAutocomplete';
import SearchableSelect from '@/shared/presentation/components/SearchableSelect';
import { DIALOG_CONTENT_SCROLL_SX } from '@/shared/presentation/theme/dialogStyles';
import { confirmDiscard } from '@/shared/utils/confirmDiscard';
import { dizimistaFormSchema, type DizimistaFormValues } from '@/contextos/dizimo/presentation/schemas/dizimoSchemas';
import type {
  AtualizarDizimistaPayload,
  CadastrarDizimistaPayload,
  DizimistaResumo,
  MeioDevolucao,
} from '@/contextos/dizimo/domain/dizimo';
import { MEIO_DEVOLUCAO_LABELS } from '@/shared/utils/statusMeta/dizimoStatus';

interface FielOpcao {
  id: string;
  nome: string;
  dataNascimento?: string | null;
}

interface UnidadeOpcao {
  id: string;
  nome: string;
}

interface DizimistaFormModalProps {
  open: boolean;
  onClose: () => void;
  editing: DizimistaResumo | null;
  fieis: FielOpcao[];
  unidades: UnidadeOpcao[];
  isPending: boolean;
  onCreate: (payload: CadastrarDizimistaPayload) => Promise<void>;
  onUpdate: (id: string, payload: AtualizarDizimistaPayload) => Promise<void>;
  /** Quem pode cadastrar fiéis (módulo `fiel`); sem isso o modal só orienta procurar a Secretaria. */
  canCadastrarFiel?: boolean;
  onNovoFiel?: () => void;
  onEditarFiel?: (fielId: string) => void;
  /** Fiel recém-cadastrado/editado no módulo `fiel`, a selecionar no formulário. */
  selecionarFielId?: string | null;
}

const MEIOS = (Object.entries(MEIO_DEVOLUCAO_LABELS) as [MeioDevolucao, string][]).map(([value, label]) => ({
  value,
  label,
}));

const EMPTY: DizimistaFormValues = {
  fielId: '',
  unidadeTerritorialId: '',
  nomeParaIntencao: '',
  dataAniversarioMatrimonio: '',
  diaPreferencial: '',
  valorCompromisso: '',
  meioPreferencial: '',
  dataAdesao: new Date().toISOString().slice(0, 10),
  consentimentoAceito: false,
  autorizarIntencaoAniversario: false,
  autorizarParticipacaoSorteio: false,
};

/**
 * Modal unificado de cadastro e edição de dizimista (CNBB Doc. 106 + opt-in LGPD Art. 11, I).
 */
export const DizimistaFormModal = ({
  open,
  onClose,
  editing,
  fieis,
  unidades,
  isPending,
  onCreate,
  onUpdate,
  canCadastrarFiel = false,
  onNovoFiel,
  onEditarFiel,
  selecionarFielId,
}: DizimistaFormModalProps) => {
  const isEditing = Boolean(editing);
  const {
    control,
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    getValues,
    formState: { errors, isDirty },
  } = useForm<DizimistaFormValues>({
    resolver: zodResolver(dizimistaFormSchema),
    defaultValues: EMPTY,
  });

  // Reinicia ao abrir, ao fechar e ao trocar o dizimista editado: cancelar nunca deixa rastro na próxima adesão.
  const editingId = editing?.id ?? '';
  const sessao = open ? `aberto:${editingId}` : 'fechado';
  const sessaoRef = useRef('fechado');
  useEffect(() => {
    if (sessaoRef.current === sessao) return;
    sessaoRef.current = sessao;
    if (!open) {
      reset({ ...EMPTY, dataAdesao: new Date().toISOString().slice(0, 10) });
      return;
    }
    if (editing) {
      reset({
        fielId: editing.fielId,
        unidadeTerritorialId: editing.unidadeTerritorialId,
        nomeParaIntencao: editing.nomeParaIntencao ?? '',
        dataAniversarioMatrimonio: editing.dataAniversarioMatrimonio ?? '',
        diaPreferencial: editing.diaPreferencial != null ? String(editing.diaPreferencial) : '',
        valorCompromisso: editing.valorCompromisso != null ? String(editing.valorCompromisso) : '',
        meioPreferencial: editing.meioPreferencial ?? '',
        dataAdesao: editing.dataAdesao,
        consentimentoAceito: true,
        autorizarIntencaoAniversario: editing.autorizarIntencaoAniversario,
        autorizarParticipacaoSorteio: editing.autorizarParticipacaoSorteio,
      });
    } else {
      reset({
        ...EMPTY,
        dataAdesao: new Date().toISOString().slice(0, 10),
        unidadeTerritorialId: unidades[0]?.id ?? '',
      });
    }
  }, [sessao, open, editing, reset, unidades]);

  // As comunidades podem chegar depois da abertura: preenche o padrão sem apagar o que já foi digitado.
  useEffect(() => {
    if (open && !editing && !getValues('unidadeTerritorialId') && unidades[0]) {
      setValue('unidadeTerritorialId', unidades[0].id);
    }
  }, [open, editing, unidades, getValues, setValue]);

  useEffect(() => {
    if (open && !editing && selecionarFielId) setValue('fielId', selecionarFielId, { shouldValidate: true, shouldDirty: true });
  }, [open, editing, selecionarFielId, setValue]);

  const selectedFielId = watch('fielId');
  const selectedFiel = fieis.find((f) => f.id === selectedFielId);
  const consentimentoAceito = watch('consentimentoAceito');

  const handleClose = () => confirmDiscard(isDirty, onClose);

  const onSubmit = async (values: DizimistaFormValues) => {
    const valorNum = values.valorCompromisso ? Number(values.valorCompromisso.replace(',', '.')) : null;
    const diaNum = values.diaPreferencial ? Number(values.diaPreferencial) : null;
    const comum = {
      unidadeTerritorialId: values.unidadeTerritorialId,
      nomeParaIntencao: values.nomeParaIntencao?.trim() || null,
      dataAniversarioMatrimonio: values.dataAniversarioMatrimonio || null,
      diaPreferencial: diaNum,
      valorCompromisso: valorNum,
      meioPreferencial: values.meioPreferencial || null,
      autorizarIntencaoAniversario: values.autorizarIntencaoAniversario,
      autorizarParticipacaoSorteio: values.autorizarParticipacaoSorteio,
    };
    if (editing) {
      await onUpdate(editing.id, comum);
      return;
    }
    await onCreate({
      ...comum,
      fielId: values.fielId,
      dataAdesao: values.dataAdesao || null,
      consentimentoAceito: values.consentimentoAceito,
    });
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth>
      <DialogTitle>{isEditing ? 'Editar dizimista' : 'Novo dizimista'}</DialogTitle>
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <DialogContent dividers sx={DIALOG_CONTENT_SCROLL_SX}>
          <Stack spacing={2.5}>
            <Card variant="outlined" sx={{ borderRadius: 2 }}>
              <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 2 }}>
                  <PersonIcon color="primary" fontSize="small" />
                  <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'primary.main' }}>
                    Vínculo e Identificação
                  </Typography>
                </Stack>
                <Grid container spacing={2}>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    {isEditing ? (
                      <TextField fullWidth size="small" label="Fiel vinculado" value={editing?.nomeExibicao ?? ''} disabled />
                    ) : (
                      <Controller
                        name="fielId"
                        control={control}
                        render={({ field }) => (
                          <SearchableAutocomplete
                            options={fieis}
                            getOptionLabel={(o) => o.nome}
                            value={fieis.find((f) => f.id === field.value) ?? null}
                            onChange={(_, v) => field.onChange(v?.id ?? '')}
                            isOptionEqualToValue={(a, b) => a.id === b.id}
                            renderInput={(params) => (
                              <TextField
                                {...params}
                                size="small"
                                label="Fiel"
                                required
                                error={Boolean(errors.fielId)}
                                helperText={errors.fielId?.message}
                              />
                            )}
                          />
                        )}
                      />
                    )}
                    {!isEditing && (
                      canCadastrarFiel ? (
                        <Stack direction="row" spacing={1} sx={{ mt: 1, flexWrap: 'wrap' }}>
                          <ActionButton title="Cadastrar novo fiel" icon={<PersonAddIcon />} color="primary" onClick={() => onNovoFiel?.()} />
                          {selectedFiel && (
                            <ActionButton title="Editar cadastro do fiel" icon={<EditIcon />} color="primary" variant="outlined" onClick={() => onEditarFiel?.(selectedFiel.id)} />
                          )}
                        </Stack>
                      ) : (
                        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>
                          Fiel não encontrado? O cadastro civil é feito pela Secretaria Paroquial, no módulo Fiéis.
                        </Typography>
                      )
                    )}
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Controller
                      name="unidadeTerritorialId"
                      control={control}
                      render={({ field }) => (
                        <SearchableSelect
                          label="Matriz / Comunidade"
                          required
                          value={field.value}
                          onChange={(e) => field.onChange(e.target.value)}
                          error={Boolean(errors.unidadeTerritorialId)}
                          helperText={errors.unidadeTerritorialId?.message}
                        >
                          {unidades.map((u) => (
                            <MenuItem key={u.id} value={u.id}>{u.nome}</MenuItem>
                          ))}
                        </SearchableSelect>
                      )}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      fullWidth
                      size="small"
                      label="Nome para intenção / sorteio (opcional)"
                      placeholder="Ex.: Casal José e Maria"
                      error={Boolean(errors.nomeParaIntencao)}
                      helperText={errors.nomeParaIntencao?.message ?? 'Se vazio, usa o nome do fiel.'}
                      {...register('nomeParaIntencao')}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      fullWidth
                      size="small"
                      type="date"
                      label="Aniversário de matrimônio (opcional)"
                      slotProps={{ inputLabel: { shrink: true } }}
                      {...register('dataAniversarioMatrimonio')}
                    />
                  </Grid>
                  {!isEditing && selectedFiel && !selectedFiel.dataNascimento && (
                    <Grid size={{ xs: 12 }}>
                      <Alert severity="info">
                        Este fiel não possui data de nascimento cadastrada. Para aparecer nas intenções de aniversariantes natalícios, atualize o cadastro do fiel (botão acima ou módulo Fiéis).
                      </Alert>
                    </Grid>
                  )}
                </Grid>
              </CardContent>
            </Card>

            <Card variant="outlined" sx={{ borderRadius: 2 }}>
              <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 2 }}>
                  <VolunteerActivismIcon color="primary" fontSize="small" />
                  <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'primary.main' }}>
                    Contribuição Voluntária (Referencial)
                  </Typography>
                </Stack>
                <Grid container spacing={2}>
                  <Grid size={{ xs: 12, sm: 4 }}>
                    <TextField
                      fullWidth
                      size="small"
                      label="Dia preferencial (1 a 28)"
                      inputMode="numeric"
                      error={Boolean(errors.diaPreferencial)}
                      helperText={errors.diaPreferencial?.message}
                      {...register('diaPreferencial')}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 4 }}>
                    <TextField
                      fullWidth
                      size="small"
                      label="Valor referencial (R$)"
                      placeholder="Opcional"
                      inputMode="decimal"
                      error={Boolean(errors.valorCompromisso)}
                      helperText={errors.valorCompromisso?.message ?? 'Caráter livre e voluntário.'}
                      {...register('valorCompromisso')}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 4 }}>
                    <Controller
                      name="meioPreferencial"
                      control={control}
                      render={({ field }) => (
                        <SearchableSelect
                          label="Meio preferencial"
                          value={field.value ?? ''}
                          onChange={(e) => field.onChange(e.target.value)}
                        >
                          <MenuItem value="">Não informado</MenuItem>
                          {MEIOS.map((m) => (
                            <MenuItem key={m.value} value={m.value}>{m.label}</MenuItem>
                          ))}
                        </SearchableSelect>
                      )}
                    />
                  </Grid>
                  {!isEditing && (
                    <Grid size={{ xs: 12, sm: 4 }}>
                      <TextField
                        fullWidth
                        size="small"
                        type="date"
                        label="Data de adesão"
                        slotProps={{ inputLabel: { shrink: true } }}
                        {...register('dataAdesao')}
                      />
                    </Grid>
                  )}
                </Grid>
              </CardContent>
            </Card>

            <Card variant="outlined" sx={{ borderRadius: 2 }}>
              <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 1.5 }}>
                  <PrivacyTipIcon color="primary" fontSize="small" />
                  <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'primary.main' }}>
                    Consentimentos e Privacidade (LGPD Art. 11, I)
                  </Typography>
                </Stack>
                <Stack spacing={1}>
                  <Controller
                    name="autorizarIntencaoAniversario"
                    control={control}
                    render={({ field }) => (
                      <FormControlLabel
                        control={<Checkbox size="small" checked={field.value} onChange={(_, v) => field.onChange(v)} />}
                        label="Autorizo citar o nome nas intenções da Missa pelos dizimistas aniversariantes do mês."
                      />
                    )}
                  />
                  <Controller
                    name="autorizarParticipacaoSorteio"
                    control={control}
                    render={({ field }) => (
                      <FormControlLabel
                        control={<Checkbox size="small" checked={field.value} onChange={(_, v) => field.onChange(v)} />}
                        label="Autorizo participar do sorteio mensal de lembranças comunitárias e divulgar o nome se sorteado."
                      />
                    )}
                  />
                  {!isEditing && (
                    <Controller
                      name="consentimentoAceito"
                      control={control}
                      render={({ field }) => (
                        <FormControlLabel
                          control={<Checkbox size="small" checked={field.value} onChange={(_, v) => field.onChange(v)} />}
                          label="Confirmo que o fiel manifestou consentimento específico e informado para o registro como dizimista (revogável a qualquer momento)."
                        />
                      )}
                    />
                  )}
                  {!isEditing && !consentimentoAceito && (
                    <Alert severity="warning">
                      O consentimento específico LGPD é obrigatório para concluir o cadastro como dizimista.
                    </Alert>
                  )}
                </Stack>
              </CardContent>
            </Card>
          </Stack>
        </DialogContent>
        <DialogActions>
          <ActionButton title="Cancelar" icon={<CloseIcon />} color="secondary" onClick={handleClose} />
          <ActionButton
            title="Salvar"
            icon={<SaveIcon />}
            color="primary"
            type="submit"
            disabled={isPending || (!isEditing && !consentimentoAceito)}
          />
        </DialogActions>
      </form>
    </Dialog>
  );
};
