import { useEffect } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Box, Card, CardContent, Dialog, DialogActions, DialogContent, DialogTitle, Grid, MenuItem, Stack, TextField, Typography } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import SaveIcon from '@mui/icons-material/Save';
import DescriptionIcon from '@mui/icons-material/Description';
import SchoolIcon from '@mui/icons-material/School';
import CakeIcon from '@mui/icons-material/Cake';
import ActionButton from '@/shared/presentation/components/ActionButton';
import SearchableSelect from '@/shared/presentation/components/SearchableSelect';
import { DIALOG_CONTENT_SCROLL_SX } from '@/shared/presentation/theme/dialogStyles';
import { planoCatequeseSchema } from '@/contextos/catequese/presentation/schemas/catequeseSchemas';
import type { PlanoCatequese, SalvarPlanoPayload } from '@/contextos/catequese/domain/catequese';

interface Props {
  open: boolean;
  editing: PlanoCatequese | null;
  unidades: { id: string; nome: string }[];
  isPending: boolean;
  onClose: () => void;
  onSave: (payload: SalvarPlanoPayload, id?: string) => Promise<void>;
}

/** Modal unificado de criação/edição do Plano de Catequese (Cân. 776 CIC). */
export const PlanoCatequeseFormModal = ({ open, editing, unidades, isPending, onClose, onSave }: Props) => {
  const { control, handleSubmit, reset, formState: { errors } } = useForm({
    resolver: zodResolver(planoCatequeseSchema),
    defaultValues: {
      anoReferencia: new Date().getFullYear(),
      unidadeTerritorialId: '',
      titulo: '',
      diretrizDiocesana: '',
      objetivosPastorais: '',
      planoFormacaoCatequistas: '',
      planoEncontrosFamilias: '',
      idadeMinimaInfantil: 7,
      idadeMinimaCrisma: 14,
      idadeMinimaAdultos: 18,
    },
  });

  useEffect(() => {
    if (!open) return;
    reset({
      anoReferencia: editing?.anoReferencia ?? new Date().getFullYear(),
      unidadeTerritorialId: editing?.unidadeTerritorialId ?? '',
      titulo: editing?.titulo ?? '',
      diretrizDiocesana: editing?.diretrizDiocesana ?? '',
      objetivosPastorais: editing?.objetivosPastorais ?? '',
      planoFormacaoCatequistas: editing?.planoFormacaoCatequistas ?? '',
      planoEncontrosFamilias: editing?.planoEncontrosFamilias ?? '',
      idadeMinimaInfantil: editing?.idadeMinimaInfantil ?? 7,
      idadeMinimaCrisma: editing?.idadeMinimaCrisma ?? 14,
      idadeMinimaAdultos: editing?.idadeMinimaAdultos ?? 18,
    });
  }, [open, editing, reset]);

  const submit = handleSubmit(async (values) => {
    await onSave(
      { ...values, unidadeTerritorialId: values.unidadeTerritorialId || null },
      editing?.id,
    );
  });

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>{editing ? 'Editar Plano de Catequese' : 'Novo Plano de Catequese'}</DialogTitle>
      <Box component="form" onSubmit={submit} noValidate>
        <DialogContent dividers sx={DIALOG_CONTENT_SCROLL_SX}>
          <Stack spacing={2.5}>
            <Card variant="outlined" sx={{ borderRadius: 2 }}>
              <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 2 }}>
                  <DescriptionIcon color="primary" fontSize="small" />
                  <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'primary.main' }}>Identificação e Âmbito</Typography>
                </Stack>
                <Grid container spacing={2}>
                  <Grid size={{ xs: 12, sm: 3 }}>
                    <Controller
                      name="anoReferencia"
                      control={control}
                      render={({ field }) => (
                        <TextField {...field} type="number" size="small" fullWidth required label="Ano" onChange={(e) => field.onChange(Number(e.target.value))} error={Boolean(errors.anoReferencia)} helperText={errors.anoReferencia?.message} />
                      )}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 9 }}>
                    <Controller
                      name="titulo"
                      control={control}
                      render={({ field }) => (
                        <TextField {...field} size="small" fullWidth required label="Título do plano" error={Boolean(errors.titulo)} helperText={errors.titulo?.message} />
                      )}
                    />
                  </Grid>
                  <Grid size={{ xs: 12 }}>
                    <Controller
                      name="unidadeTerritorialId"
                      control={control}
                      render={({ field }) => (
                        <SearchableSelect label="Âmbito (opcional — em branco = toda a paróquia)" value={field.value ?? ''} onChange={field.onChange}>
                          <MenuItem value="">Âmbito Paroquial</MenuItem>
                          {unidades.map((u) => <MenuItem key={u.id} value={u.id}>{u.nome}</MenuItem>)}
                        </SearchableSelect>
                      )}
                    />
                  </Grid>
                </Grid>
              </CardContent>
            </Card>

            <Card variant="outlined" sx={{ borderRadius: 2 }}>
              <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 2 }}>
                  <SchoolIcon color="primary" fontSize="small" />
                  <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'primary.main' }}>Diretrizes e Formação (Cân. 774 e 780)</Typography>
                </Stack>
                <Grid container spacing={2}>
                  <Grid size={{ xs: 12 }}>
                    <Controller name="diretrizDiocesana" control={control} render={({ field }) => (
                      <TextField {...field} size="small" fullWidth multiline minRows={2} label="Diretrizes diocesanas" />
                    )} />
                  </Grid>
                  <Grid size={{ xs: 12 }}>
                    <Controller name="objetivosPastorais" control={control} render={({ field }) => (
                      <TextField {...field} size="small" fullWidth multiline minRows={2} label="Objetivos pastorais" />
                    )} />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Controller name="planoFormacaoCatequistas" control={control} render={({ field }) => (
                      <TextField {...field} size="small" fullWidth multiline minRows={2} label="Formação contínua de catequistas" />
                    )} />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Controller name="planoEncontrosFamilias" control={control} render={({ field }) => (
                      <TextField {...field} size="small" fullWidth multiline minRows={2} label="Encontros com as famílias" />
                    )} />
                  </Grid>
                </Grid>
              </CardContent>
            </Card>

            <Card variant="outlined" sx={{ borderRadius: 2 }}>
              <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 2 }}>
                  <CakeIcon color="primary" fontSize="small" />
                  <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'primary.main' }}>Idades Referenciais (orientativas)</Typography>
                </Stack>
                <Grid container spacing={2}>
                  <Grid size={{ xs: 12, sm: 4 }}>
                    <Controller name="idadeMinimaInfantil" control={control} render={({ field }) => (
                      <TextField {...field} type="number" size="small" fullWidth label="Infantil (anos)" onChange={(e) => field.onChange(Number(e.target.value))} />
                    )} />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 4 }}>
                    <Controller name="idadeMinimaCrisma" control={control} render={({ field }) => (
                      <TextField {...field} type="number" size="small" fullWidth label="Crisma (anos)" onChange={(e) => field.onChange(Number(e.target.value))} />
                    )} />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 4 }}>
                    <Controller name="idadeMinimaAdultos" control={control} render={({ field }) => (
                      <TextField {...field} type="number" size="small" fullWidth label="Adultos (anos)" onChange={(e) => field.onChange(Number(e.target.value))} />
                    )} />
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </Stack>
        </DialogContent>
        <DialogActions>
          <ActionButton title="Cancelar" icon={<CloseIcon />} color="secondary" onClick={onClose} />
          <ActionButton title="Salvar plano" label="Salvar" type="submit" icon={<SaveIcon />} disabled={isPending} />
        </DialogActions>
      </Box>
    </Dialog>
  );
};
