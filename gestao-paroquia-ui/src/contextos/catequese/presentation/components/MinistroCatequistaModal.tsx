import { useEffect } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Box, Card, CardContent, Checkbox, Dialog, DialogActions, DialogContent, DialogTitle, FormControlLabel, Grid, MenuItem, Stack, TextField, Typography } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import SaveIcon from '@mui/icons-material/Save';
import VerifiedIcon from '@mui/icons-material/Verified';
import ActionButton from '@/shared/presentation/components/ActionButton';
import SearchableSelect from '@/shared/presentation/components/SearchableSelect';
import { DIALOG_CONTENT_SCROLL_SX } from '@/shared/presentation/theme/dialogStyles';
import { ministroCatequistaSchema } from '@/contextos/catequese/presentation/schemas/catequeseSchemas';
import type { MinistroCatequista, SalvarMinistroPayload } from '@/contextos/catequese/domain/catequese';

interface Props {
  open: boolean;
  editing: MinistroCatequista | null;
  fieis: { id: string; nome: string }[];
  isPending: boolean;
  onClose: () => void;
  onSave: (payload: SalvarMinistroPayload, id?: string) => Promise<void>;
}

/** Modal de cadastro de Ministro Catequista instituído (Antiquum Ministerium — Cân. 230 §1). */
export const MinistroCatequistaModal = ({ open, editing, fieis, isPending, onClose, onSave }: Props) => {
  const { control, handleSubmit, reset, formState: { errors } } = useForm({
    resolver: zodResolver(ministroCatequistaSchema),
    defaultValues: {
      fielId: '',
      dataInstituicao: new Date().toISOString().slice(0, 10),
      dioceseInstituicao: '',
      referenciaDecreto: '',
      termoProtecaoMenoresEm: '',
      termoProtecaoMenoresValidoAte: '',
      ativo: true,
    },
  });

  useEffect(() => {
    if (!open) return;
    reset({
      fielId: editing?.fielId ?? '',
      dataInstituicao: editing?.dataInstituicao ?? new Date().toISOString().slice(0, 10),
      dioceseInstituicao: editing?.dioceseInstituicao ?? '',
      referenciaDecreto: editing?.referenciaDecreto ?? '',
      termoProtecaoMenoresEm: editing?.termoProtecaoMenoresEm ?? '',
      termoProtecaoMenoresValidoAte: editing?.termoProtecaoMenoresValidoAte ?? '',
      ativo: editing?.ativo ?? true,
    });
  }, [open, editing, reset]);

  const submit = handleSubmit(async (values) => {
    await onSave(
      {
        ...values,
        termoProtecaoMenoresEm: values.termoProtecaoMenoresEm || null,
        termoProtecaoMenoresValidoAte: values.termoProtecaoMenoresValidoAte || null,
      },
      editing?.id,
    );
  });

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>{editing ? 'Editar Ministro Catequista' : 'Registrar Ministro Catequista'}</DialogTitle>
      <Box component="form" onSubmit={submit} noValidate>
        <DialogContent dividers sx={DIALOG_CONTENT_SCROLL_SX}>
          <Stack spacing={2.5}>
            <Card variant="outlined" sx={{ borderRadius: 2 }}>
              <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 2 }}>
                  <VerifiedIcon color="primary" fontSize="small" />
                  <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'primary.main' }}>Instituição Ministerial (Antiquum Ministerium)</Typography>
                </Stack>
                <Stack spacing={2}>
                  <Controller
                    name="fielId"
                    control={control}
                    render={({ field }) => (
                      <SearchableSelect label="Fiel instituído *" value={field.value} onChange={field.onChange} disabled={Boolean(editing)} error={Boolean(errors.fielId)} helperText={errors.fielId?.message}>
                        {fieis.map((f) => <MenuItem key={f.id} value={f.id}>{f.nome}</MenuItem>)}
                      </SearchableSelect>
                    )}
                  />
                  <Grid container spacing={2}>
                    <Grid size={{ xs: 12, sm: 5 }}>
                      <Controller name="dataInstituicao" control={control} render={({ field }) => (
                        <TextField {...field} type="date" size="small" fullWidth required label="Data de instituição" slotProps={{ inputLabel: { shrink: true } }} error={Boolean(errors.dataInstituicao)} helperText={errors.dataInstituicao?.message} />
                      )} />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 7 }}>
                      <Controller name="dioceseInstituicao" control={control} render={({ field }) => (
                        <TextField {...field} size="small" fullWidth required label="Diocese de instituição" error={Boolean(errors.dioceseInstituicao)} helperText={errors.dioceseInstituicao?.message} />
                      )} />
                    </Grid>
                  </Grid>
                  <Controller name="referenciaDecreto" control={control} render={({ field }) => (
                    <TextField {...field} size="small" fullWidth label="Referência do decreto / provisão" />
                  )} />
                  <Grid container spacing={2}>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <Controller name="termoProtecaoMenoresEm" control={control} render={({ field }) => (
                        <TextField {...field} type="date" size="small" fullWidth label="Termo proteção assinado em" slotProps={{ inputLabel: { shrink: true } }} />
                      )} />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <Controller name="termoProtecaoMenoresValidoAte" control={control} render={({ field }) => (
                        <TextField {...field} type="date" size="small" fullWidth label="Validade do termo" slotProps={{ inputLabel: { shrink: true } }} />
                      )} />
                    </Grid>
                  </Grid>
                  <Controller name="ativo" control={control} render={({ field }) => (
                    <FormControlLabel control={<Checkbox checked={field.value} onChange={(_, v) => field.onChange(v)} />} label="Ministério ativo na paróquia" />
                  )} />
                </Stack>
              </CardContent>
            </Card>
          </Stack>
        </DialogContent>
        <DialogActions>
          <ActionButton title="Cancelar" icon={<CloseIcon />} color="secondary" onClick={onClose} />
          <ActionButton title="Salvar ministro" label="Salvar" type="submit" icon={<SaveIcon />} disabled={isPending} />
        </DialogActions>
      </Box>
    </Dialog>
  );
};
