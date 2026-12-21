import { useEffect, useState } from 'react';
import { Alert, Dialog, DialogActions, DialogContent, DialogTitle, Stack, TextField, Typography } from '@mui/material';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CloseIcon from '@mui/icons-material/Close';
import HourglassEmptyIcon from '@mui/icons-material/HourglassEmpty';
import ActionButton from '@/shared/presentation/components/ActionButton';
import { DIALOG_CONTENT_SCROLL_SX } from '@/shared/presentation/theme/dialogStyles';
import type { InscricaoCatequese } from '@/contextos/catequese/domain/catequese';

interface Props {
  inscricao: InscricaoCatequese | null;
  isPending: boolean;
  onClose: () => void;
  onDecidir: (id: string, acolher: boolean, parecer: string) => Promise<void>;
}

/** Diálogo para registro da decisão colegiada sobre admissão tardia (catequistas, coordenador, Pároco e família). */
export const DiscernimentoAdmissaoTardiaDialog = ({ inscricao, isPending, onClose, onDecidir }: Props) => {
  const [parecer, setParecer] = useState('');
  const [erro, setErro] = useState('');

  useEffect(() => {
    setParecer('');
    setErro('');
  }, [inscricao]);

  const confirmar = async (acolher: boolean) => {
    if (!inscricao) return;
    if (parecer.trim().length < 5) {
      setErro('Registre o parecer do discernimento pastoral (mínimo 5 caracteres).');
      return;
    }
    setErro('');
    await onDecidir(inscricao.id, acolher, parecer.trim());
  };

  return (
    <Dialog open={Boolean(inscricao)} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>Discernimento de Admissão Tardia</DialogTitle>
      <DialogContent dividers sx={DIALOG_CONTENT_SCROLL_SX}>
        <Stack spacing={2}>
          <Typography variant="body2">
            Catequizando: <strong>{inscricao?.catequizandoNome}</strong> · Turma: <strong>{inscricao?.turmaNome}</strong>
          </Typography>
          {inscricao?.motivoAdmissaoTardia && (
            <Alert severity="info">Contexto da família: {inscricao.motivoAdmissaoTardia}</Alert>
          )}
          <TextField
            label="Parecer colegiado (catequistas, coordenador, Pároco e família) *"
            size="small"
            fullWidth
            multiline
            minRows={3}
            value={parecer}
            onChange={(e) => setParecer(e.target.value)}
            error={Boolean(erro)}
            helperText={erro || 'Este texto é armazenado criptografado (AES-256-GCM).'}
          />
        </Stack>
      </DialogContent>
      <DialogActions>
        <ActionButton title="Cancelar" icon={<CloseIcon />} color="secondary" onClick={onClose} />
        <ActionButton title="Fila de espera" label="Fila de espera" color="warning" variant="outlined" icon={<HourglassEmptyIcon />} disabled={isPending} onClick={() => confirmar(false)} />
        <ActionButton title="Acolher na turma" label="Acolher na turma" color="success" variant="contained" icon={<CheckCircleIcon />} disabled={isPending} onClick={() => confirmar(true)} />
      </DialogActions>
    </Dialog>
  );
};
