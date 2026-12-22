import React from 'react';
import { Dialog, DialogActions, DialogContent, DialogTitle, Typography, Stack } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import DeleteIcon from '@mui/icons-material/Delete';
import ActionButton from '@/shared/presentation/components/ActionButton';
import { DIALOG_CONTENT_SCROLL_SX } from '@/shared/presentation/theme/dialogStyles';
import { AtivoPatrimonial } from '@/shared/domain/types/types';

interface AtivoExcluirConfirmDialogProps {
  open: boolean;
  ativo: AtivoPatrimonial | null;
  isPending?: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

/** Confirmação de exclusão lógica (soft delete) de um ativo patrimonial. */
export const AtivoExcluirConfirmDialog: React.FC<AtivoExcluirConfirmDialogProps> = ({
  open,
  ativo,
  isPending,
  onClose,
  onConfirm,
}) => (
  <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
    <DialogTitle>Excluir Ativo</DialogTitle>
    <DialogContent dividers sx={DIALOG_CONTENT_SCROLL_SX}>
      <Stack spacing={2.5}>
        <Typography>
          Tem certeza que deseja excluir o ativo <strong>{ativo?.nome}</strong>?
        </Typography>
        <Typography variant="body2" color="text.secondary">
          O registro será desincorporado do patrimônio (exclusão lógica) e sairá das listagens.
          Ativos com manutenção em aberto ou reservas futuras confirmadas não podem ser excluídos.
        </Typography>
      </Stack>
    </DialogContent>
    <DialogActions sx={{ px: 3, py: 2 }}>
      <ActionButton title="Cancelar" icon={<CloseIcon />} color="secondary" onClick={onClose} />
      <ActionButton
        title="Excluir"
        icon={<DeleteIcon />}
        color="error"
        onClick={onConfirm}
        disabled={isPending}
      />
    </DialogActions>
  </Dialog>
);

export default AtivoExcluirConfirmDialog;
