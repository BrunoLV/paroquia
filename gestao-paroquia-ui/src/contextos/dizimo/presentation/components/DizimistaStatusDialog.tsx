import { useEffect, useState } from 'react';
import {
  Card,
  CardContent,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import PauseCircleIcon from '@mui/icons-material/PauseCircle';
import ActionButton from '@/shared/presentation/components/ActionButton';
import { DIALOG_CONTENT_SCROLL_SX } from '@/shared/presentation/theme/dialogStyles';
import type { StatusDizimista } from '@/contextos/dizimo/domain/dizimo';

interface DizimistaStatusDialogProps {
  open: boolean;
  nomeDizimista: string;
  novoStatus: StatusDizimista;
  isPending: boolean;
  onClose: () => void;
  onConfirm: (motivo?: string) => Promise<void>;
}

/** Confirma alteração de status (pausa, reativação ou encerramento) do dizimista. */
export const DizimistaStatusDialog = ({
  open,
  nomeDizimista,
  novoStatus,
  isPending,
  onClose,
  onConfirm,
}: DizimistaStatusDialogProps) => {
  const [motivo, setMotivo] = useState('');

  useEffect(() => {
    if (open) setMotivo('');
  }, [open]);

  const label = novoStatus === 'ATIVO' ? 'Reativar dizimista' : novoStatus === 'PAUSADO' ? 'Pausar dizimista' : 'Encerrar vínculo';

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>{label}</DialogTitle>
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          void onConfirm(motivo.trim() || undefined);
        }}
      >
        <DialogContent dividers sx={DIALOG_CONTENT_SCROLL_SX}>
          <Stack spacing={2.5}>
            <Card variant="outlined" sx={{ borderRadius: 2 }}>
              <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                <Stack spacing={2}>
                  <Typography variant="body2">
                    Confirmar alteração de status de <strong>{nomeDizimista}</strong> para <strong>{novoStatus}</strong>?
                  </Typography>
                  {novoStatus !== 'ATIVO' && (
                    <TextField
                      fullWidth
                      size="small"
                      multiline
                      minRows={2}
                      label="Motivo (opcional)"
                      value={motivo}
                      onChange={(e) => setMotivo(e.target.value)}
                    />
                  )}
                </Stack>
              </CardContent>
            </Card>
          </Stack>
        </DialogContent>
        <DialogActions>
          <ActionButton title="Cancelar" icon={<CloseIcon />} color="secondary" onClick={onClose} />
          <ActionButton
            title="Confirmar"
            icon={novoStatus === 'ATIVO' ? <CheckCircleIcon /> : <PauseCircleIcon />}
            color={novoStatus === 'ENCERRADO' ? 'error' : novoStatus === 'PAUSADO' ? 'warning' : 'success'}
            type="submit"
            disabled={isPending}
          />
        </DialogActions>
      </form>
    </Dialog>
  );
};
