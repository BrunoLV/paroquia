import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Alert,
  Card,
  CardContent,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  TextField,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import UndoIcon from '@mui/icons-material/Undo';
import ActionButton from '@/shared/presentation/components/ActionButton';
import { DIALOG_CONTENT_SCROLL_SX } from '@/shared/presentation/theme/dialogStyles';
import { estornoDevolucaoSchema, type EstornoDevolucaoValues } from '@/contextos/dizimo/presentation/schemas/dizimoSchemas';
import type { DevolucaoDizimo } from '@/contextos/dizimo/domain/dizimo';

interface EstornoDevolucaoDialogProps {
  devolucao: DevolucaoDizimo | null;
  isPending: boolean;
  onClose: () => void;
  onConfirm: (id: string, motivo: string) => Promise<void>;
}

/** Estorno formal auditado (Cân. 1284) — substitui qualquer exclusão física de lançamento contábil. */
export const EstornoDevolucaoDialog = ({ devolucao, isPending, onClose, onConfirm }: EstornoDevolucaoDialogProps) => {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<EstornoDevolucaoValues>({
    resolver: zodResolver(estornoDevolucaoSchema),
    defaultValues: { motivo: '' },
  });

  useEffect(() => {
    if (devolucao) reset({ motivo: '' });
  }, [devolucao, reset]);

  return (
    <Dialog open={Boolean(devolucao)} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>Estornar devolução de dízimo</DialogTitle>
      <form
        noValidate
        onSubmit={handleSubmit(async (values) => {
          if (devolucao) await onConfirm(devolucao.id, values.motivo);
        })}
      >
        <DialogContent dividers sx={DIALOG_CONTENT_SCROLL_SX}>
          <Stack spacing={2.5}>
            <Alert severity="warning">
              O lançamento <strong>{devolucao?.numeroRecibo}</strong> não é excluído fisicamente (Cân. 1284). Ele ficará registrado como <strong>Estornado</strong> com justificativa auditada.
            </Alert>
            <Card variant="outlined" sx={{ borderRadius: 2 }}>
              <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                <TextField
                  fullWidth
                  size="small"
                  required
                  multiline
                  minRows={3}
                  label="Motivo do estorno"
                  error={Boolean(errors.motivo)}
                  helperText={errors.motivo?.message}
                  {...register('motivo')}
                />
              </CardContent>
            </Card>
          </Stack>
        </DialogContent>
        <DialogActions>
          <ActionButton title="Cancelar" icon={<CloseIcon />} color="secondary" onClick={onClose} />
          <ActionButton title="Confirmar estorno" icon={<UndoIcon />} color="error" type="submit" disabled={isPending} />
        </DialogActions>
      </form>
    </Dialog>
  );
};
