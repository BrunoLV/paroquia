import { Card, CardContent, Chip, Dialog, DialogActions, DialogContent, DialogTitle, Grid, Stack, Typography } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import EditIcon from '@mui/icons-material/Edit';
import VerifiedUserIcon from '@mui/icons-material/VerifiedUser';
import ShieldIcon from '@mui/icons-material/Shield';
import EventIcon from '@mui/icons-material/Event';
import EventAvailableIcon from '@mui/icons-material/EventAvailable';
import ChurchIcon from '@mui/icons-material/Church';
import BadgeIcon from '@mui/icons-material/Badge';
import ActionButton from '@/shared/presentation/components/ActionButton';
import { InfoField } from '@/shared/presentation/components/InfoField';
import { DIALOG_CONTENT_SCROLL_SX } from '@/shared/presentation/theme/dialogStyles';
import type { MinistroCatequista } from '@/contextos/catequese/domain/catequese';

interface Props {
  ministro: MinistroCatequista | null;
  onClose: () => void;
  onEditar?: (m: MinistroCatequista) => void;
}

/** Ficha somente-leitura do Ministro Catequista instituído (Antiquum Ministerium). */
export const MinistroCatequistaViewModal = ({ ministro, onClose, onEditar }: Props) => {
  if (!ministro) return null;

  return (
    <Dialog open={Boolean(ministro)} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>Detalhes do Ministro Catequista</DialogTitle>
      <DialogContent dividers sx={DIALOG_CONTENT_SCROLL_SX}>
        <Stack spacing={2.5}>
          <Card variant="outlined" sx={{ borderRadius: 2 }}>
            <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
              <Stack direction="row" spacing={1} sx={{ alignItems: 'center', justifyContent: 'space-between', mb: 2, flexWrap: 'wrap', gap: 1 }}>
                <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                  <VerifiedUserIcon color="primary" fontSize="small" />
                  <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'primary.main' }}>{ministro.fielNome}</Typography>
                </Stack>
                <Chip size="small" label={ministro.ativo ? 'Ativo' : 'Inativo'} color={ministro.ativo ? 'success' : 'default'} />
              </Stack>
              <Grid container spacing={2}>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <InfoField label="Data de instituição" icon={<EventIcon fontSize="inherit" />} value={new Date(`${ministro.dataInstituicao}T12:00:00`).toLocaleDateString('pt-BR')} />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <InfoField label="Diocese" icon={<ChurchIcon fontSize="inherit" />} value={ministro.dioceseInstituicao} />
                </Grid>
                <Grid size={{ xs: 12 }}>
                  <InfoField label="Referência do decreto / provisão" icon={<BadgeIcon fontSize="inherit" />} value={ministro.referenciaDecreto || 'Não informado'} />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <InfoField
                    label="Termo de Proteção assinado em"
                    icon={<EventIcon fontSize="inherit" />}
                    value={ministro.termoProtecaoMenoresEm ? new Date(`${ministro.termoProtecaoMenoresEm}T12:00:00`).toLocaleDateString('pt-BR') : 'Não registrado'}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <InfoField
                    label="Validade do termo"
                    icon={<EventAvailableIcon fontSize="inherit" />}
                    value={ministro.termoProtecaoMenoresValidoAte ? new Date(`${ministro.termoProtecaoMenoresValidoAte}T12:00:00`).toLocaleDateString('pt-BR') : '—'}
                  />
                </Grid>
                <Grid size={{ xs: 12 }}>
                  <InfoField
                    label="Situação do Termo de Proteção de Menores"
                    icon={<ShieldIcon fontSize="inherit" />}
                    value={<Chip size="small" label={ministro.termoVigente ? 'Vigente' : 'Pendente / Vencido'} color={ministro.termoVigente ? 'success' : 'warning'} />}
                  />
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Stack>
      </DialogContent>
      <DialogActions>
        <ActionButton title="Fechar" color="secondary" icon={<CloseIcon />} onClick={onClose} />
        {onEditar && (
          <ActionButton title="Editar ministro" label="Editar" variant="outlined" color="primary" icon={<EditIcon />} onClick={() => { onClose(); onEditar(ministro); }} />
        )}
      </DialogActions>
    </Dialog>
  );
};
