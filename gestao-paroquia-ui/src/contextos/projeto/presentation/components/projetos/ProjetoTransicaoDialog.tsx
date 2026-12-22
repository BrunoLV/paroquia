import BlockIcon from '@mui/icons-material/Block';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CloseIcon from '@mui/icons-material/Close';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import {
  Checkbox,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  Typography,
  Stack,
} from '@mui/material';
import ActionButton from '@/shared/presentation/components/ActionButton';
import { DIALOG_CONTENT_SCROLL_SX } from '@/shared/presentation/theme/dialogStyles';

interface ProjetoTransicaoDialogProps {
  open: boolean;
  transitionType: 'INICIAR' | 'CONCLUIR' | 'CANCELAR' | null;
  cancelarEventos: boolean;
  isTransitioning: boolean;
  onClose: () => void;
  onCancelarEventosChange: (checked: boolean) => void;
  onConfirm: () => void;
}

/** Confirmação de transição de ciclo de vida (iniciar, concluir ou cancelar) de projeto. */
export const ProjetoTransicaoDialog = ({
  open,
  transitionType,
  cancelarEventos,
  isTransitioning,
  onClose,
  onCancelarEventosChange,
  onConfirm,
}: ProjetoTransicaoDialogProps) => (
  <Dialog
    open={open}
    onClose={() => !isTransitioning && onClose()}
    maxWidth="xs"
    fullWidth
  >
    <DialogTitle>
      {transitionType === 'INICIAR' && 'Iniciar Projeto'}
      {transitionType === 'CONCLUIR' && 'Concluir Projeto'}
      {transitionType === 'CANCELAR' && 'Cancelar Projeto'}
    </DialogTitle>
    <DialogContent dividers sx={DIALOG_CONTENT_SCROLL_SX}>
      <Stack spacing={2.5}>
        <Typography variant="body2" sx={{ mb: transitionType === 'CANCELAR' ? 2 : 0 }}>
          {transitionType === 'INICIAR' &&
            'Tem certeza de que deseja iniciar este projeto? O status passará para Em Andamento.'}
          {transitionType === 'CONCLUIR' &&
            'Tem certeza de que deseja concluir este projeto? O status passará para Concluído e não será mais possível vincular eventos a ele.'}
          {transitionType === 'CANCELAR' && 'Tem certeza de que deseja cancelar este projeto?'}
        </Typography>
        {transitionType === 'CANCELAR' && (
          <FormControlLabel
            control={
              <Checkbox
                checked={cancelarEventos}
                onChange={(e) => onCancelarEventosChange(e.target.checked)}
                color="primary"
              />
            }
            label="Deseja cancelar também todos os eventos vinculados a este projeto?"
            sx={{ '& .MuiFormControlLabel-label': { fontSize: '0.875rem' } }}
          />
        )}
      </Stack>
    </DialogContent>
    <DialogActions>
      <ActionButton
        title="Cancelar"
        icon={<CloseIcon />}
        onClick={onClose}
        color="secondary"
        disabled={isTransitioning}
      />
      <ActionButton
        title={
          transitionType === 'CANCELAR'
            ? 'Confirmar Cancelamento'
            : transitionType === 'INICIAR'
              ? 'Iniciar Projeto'
              : 'Concluir Projeto'
        }
        icon={
          isTransitioning ? (
            <CircularProgress size={20} color="inherit" />
          ) : transitionType === 'CANCELAR' ? (
            <BlockIcon />
          ) : transitionType === 'INICIAR' ? (
            <PlayArrowIcon />
          ) : (
            <CheckCircleIcon />
          )
        }
        onClick={onConfirm}
        color={transitionType === 'CANCELAR' ? 'error' : 'primary'}
        disabled={isTransitioning}
      />
    </DialogActions>
  </Dialog>
);
