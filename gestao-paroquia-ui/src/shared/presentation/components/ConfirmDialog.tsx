import type { ReactNode } from 'react';
import { CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle, Typography } from '@mui/material';
import CheckIcon from '@mui/icons-material/Check';
import CloseIcon from '@mui/icons-material/Close';
import DeleteIcon from '@mui/icons-material/Delete';
import ActionButton from './ActionButton';
import { DIALOG_CONTENT_SCROLL_SX } from '@/shared/presentation/theme/dialogStyles';

export interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  confirmColor?: 'error' | 'primary' | 'success' | 'warning';
  confirmIcon?: ReactNode;
  isPending?: boolean;
  onConfirm: () => void;
  onClose: () => void;
}

/**
 * Diálogo acessível de confirmação (substitui `window.confirm`), seguindo integralmente
 * o contrato de modais do DESIGN_SYSTEM.md §4.
 */
const ConfirmDialog = ({
  open,
  title,
  description,
  confirmLabel = 'Confirmar',
  cancelLabel = 'Cancelar',
  confirmColor = 'error',
  confirmIcon,
  isPending = false,
  onConfirm,
  onClose,
}: ConfirmDialogProps) => {
  const defaultIcon = confirmColor === 'error' ? <DeleteIcon /> : <CheckIcon />;
  const icon = isPending ? <CircularProgress size={16} color="inherit" /> : (confirmIcon ?? defaultIcon);

  return (
    <Dialog open={open} onClose={isPending ? undefined : onClose} maxWidth="xs" fullWidth>
      <DialogTitle>{title}</DialogTitle>
      <DialogContent dividers sx={DIALOG_CONTENT_SCROLL_SX}>
        {typeof description === 'string' ? (
          <Typography variant="body2" color="text.secondary">
            {description}
          </Typography>
        ) : (
          description
        )}
      </DialogContent>
      <DialogActions>
        <ActionButton
          title={cancelLabel}
          icon={<CloseIcon />}
          color="secondary"
          variant="outlined"
          onClick={onClose}
          disabled={isPending}
        />
        <ActionButton
          title={confirmLabel}
          icon={icon as React.ReactElement}
          color={confirmColor}
          onClick={onConfirm}
          disabled={isPending}
        />
      </DialogActions>
    </Dialog>
  );
};

export default ConfirmDialog;
