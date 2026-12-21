import { useEffect } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Card,
  CardContent,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import SaveIcon from '@mui/icons-material/Save';
import PaymentsIcon from '@mui/icons-material/Payments';
import ActionButton from '@/shared/presentation/components/ActionButton';
import SearchableAutocomplete from '@/shared/presentation/components/SearchableAutocomplete';
import SearchableSelect from '@/shared/presentation/components/SearchableSelect';
import { DIALOG_CONTENT_SCROLL_SX } from '@/shared/presentation/theme/dialogStyles';
import { devolucaoFormSchema, type DevolucaoFormValues } from '@/contextos/dizimo/presentation/schemas/dizimoSchemas';
import type { DizimistaResumo, MeioDevolucao, RegistrarDevolucaoPayload, TipoDevolucao } from '@/contextos/dizimo/domain/dizimo';
import { MEIO_DEVOLUCAO_LABELS, TIPO_DEVOLUCAO_LABELS } from '@/shared/utils/statusMeta/dizimoStatus';

interface UnidadeOpcao {
  id: string;
  nome: string;
}

interface DevolucaoFormModalProps {
  open: boolean;
  onClose: () => void;
  dizimistas: DizimistaResumo[];
  unidades: UnidadeOpcao[];
  defaultDizimistaId?: string;
  defaultCompetencia?: string;
  isPending: boolean;
  onSubmitPayload: (payload: RegistrarDevolucaoPayload) => Promise<void>;
}

const TIPOS = (Object.entries(TIPO_DEVOLUCAO_LABELS) as [TipoDevolucao, string][]).map(([value, label]) => ({ value, label }));
const MEIOS = (Object.entries(MEIO_DEVOLUCAO_LABELS) as [MeioDevolucao, string][]).map(([value, label]) => ({ value, label }));

/** Modal de registro de devolução voluntária de dízimo (gera recibo sequencial anual). */
export const DevolucaoFormModal = ({
  open,
  onClose,
  dizimistas,
  unidades,
  defaultDizimistaId,
  defaultCompetencia,
  isPending,
  onSubmitPayload,
}: DevolucaoFormModalProps) => {
  const hoje = new Date().toISOString().slice(0, 10);
  const compAtual = hoje.slice(0, 7);

  const {
    control,
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<DevolucaoFormValues>({
    resolver: zodResolver(devolucaoFormSchema),
    defaultValues: {
      dizimistaId: '',
      competencia: compAtual,
      tipoDevolucao: 'MENSAL',
      valor: '',
      dataDevolucao: hoje,
      meioPagamento: 'PIX',
      unidadeTerritorialId: '',
      observacaoInterna: '',
    },
  });

  useEffect(() => {
    if (!open) return;
    const pre = dizimistas.find((d) => d.id === defaultDizimistaId);
    reset({
      dizimistaId: defaultDizimistaId ?? '',
      competencia: defaultCompetencia ?? compAtual,
      tipoDevolucao: 'MENSAL',
      valor: pre?.valorCompromisso != null ? String(pre.valorCompromisso) : '',
      dataDevolucao: hoje,
      meioPagamento: pre?.meioPreferencial ?? 'PIX',
      unidadeTerritorialId: pre?.unidadeTerritorialId ?? unidades[0]?.id ?? '',
      observacaoInterna: '',
    });
  }, [open, defaultDizimistaId, defaultCompetencia, compAtual, hoje, dizimistas, unidades, reset]);

  const onSubmit = async (values: DevolucaoFormValues) => {
    await onSubmitPayload({
      dizimistaId: values.dizimistaId,
      competencia: values.competencia,
      tipoDevolucao: values.tipoDevolucao,
      valor: Number(values.valor.replace(',', '.')),
      dataDevolucao: values.dataDevolucao,
      meioPagamento: values.meioPagamento,
      unidadeTerritorialId: values.unidadeTerritorialId || null,
      observacaoInterna: values.observacaoInterna?.trim() || null,
    });
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>Registrar devolução de dízimo</DialogTitle>
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <DialogContent dividers sx={DIALOG_CONTENT_SCROLL_SX}>
          <Stack spacing={2.5}>
            <Card variant="outlined" sx={{ borderRadius: 2 }}>
              <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 2 }}>
                  <PaymentsIcon color="primary" fontSize="small" />
                  <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'primary.main' }}>
                    Dados da Devolução
                  </Typography>
                </Stack>
                <Grid container spacing={2}>
                  <Grid size={{ xs: 12 }}>
                    <Controller
                      name="dizimistaId"
                      control={control}
                      render={({ field }) => (
                        <SearchableAutocomplete
                          options={dizimistas.filter((d) => d.status === 'ATIVO')}
                          getOptionLabel={(d) => `${d.codigoDizimista} — ${d.nomeExibicao}`}
                          value={dizimistas.find((d) => d.id === field.value) ?? null}
                          onChange={(_, v) => field.onChange(v?.id ?? '')}
                          isOptionEqualToValue={(a, b) => a.id === b.id}
                          renderInput={(params) => (
                            <TextField
                              {...params}
                              size="small"
                              label="Dizimista"
                              required
                              error={Boolean(errors.dizimistaId)}
                              helperText={errors.dizimistaId?.message}
                            />
                          )}
                        />
                      )}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      fullWidth
                      size="small"
                      type="month"
                      label="Competência"
                      required
                      slotProps={{ inputLabel: { shrink: true } }}
                      error={Boolean(errors.competencia)}
                      helperText={errors.competencia?.message}
                      {...register('competencia')}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      fullWidth
                      size="small"
                      type="date"
                      label="Data da devolução"
                      required
                      slotProps={{ inputLabel: { shrink: true } }}
                      error={Boolean(errors.dataDevolucao)}
                      helperText={errors.dataDevolucao?.message}
                      {...register('dataDevolucao')}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Controller
                      name="tipoDevolucao"
                      control={control}
                      render={({ field }) => (
                        <SearchableSelect
                          label="Tipo"
                          required
                          value={field.value}
                          onChange={(e) => field.onChange(e.target.value)}
                        >
                          {TIPOS.map((t) => (
                            <MenuItem key={t.value} value={t.value}>{t.label}</MenuItem>
                          ))}
                        </SearchableSelect>
                      )}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Controller
                      name="meioPagamento"
                      control={control}
                      render={({ field }) => (
                        <SearchableSelect
                          label="Meio de pagamento"
                          required
                          value={field.value}
                          onChange={(e) => field.onChange(e.target.value)}
                        >
                          {MEIOS.map((m) => (
                            <MenuItem key={m.value} value={m.value}>{m.label}</MenuItem>
                          ))}
                        </SearchableSelect>
                      )}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      fullWidth
                      size="small"
                      label="Valor (R$)"
                      required
                      inputMode="decimal"
                      error={Boolean(errors.valor)}
                      helperText={errors.valor?.message}
                      {...register('valor')}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Controller
                      name="unidadeTerritorialId"
                      control={control}
                      render={({ field }) => (
                        <SearchableSelect
                          label="Comunidade de acolhida"
                          value={field.value ?? ''}
                          onChange={(e) => field.onChange(e.target.value)}
                        >
                          {unidades.map((u) => (
                            <MenuItem key={u.id} value={u.id}>{u.nome}</MenuItem>
                          ))}
                        </SearchableSelect>
                      )}
                    />
                  </Grid>
                  <Grid size={{ xs: 12 }}>
                    <TextField
                      fullWidth
                      size="small"
                      multiline
                      minRows={2}
                      label="Observação interna (opcional)"
                      error={Boolean(errors.observacaoInterna)}
                      helperText={errors.observacaoInterna?.message}
                      {...register('observacaoInterna')}
                    />
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </Stack>
        </DialogContent>
        <DialogActions>
          <ActionButton title="Cancelar" icon={<CloseIcon />} color="secondary" onClick={onClose} />
          <ActionButton title="Registrar" icon={<SaveIcon />} color="primary" type="submit" disabled={isPending} />
        </DialogActions>
      </form>
    </Dialog>
  );
};
