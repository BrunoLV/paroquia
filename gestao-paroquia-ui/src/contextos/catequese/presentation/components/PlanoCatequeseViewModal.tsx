import { Card, CardContent, Dialog, DialogActions, DialogContent, DialogTitle, Grid, Stack, Typography } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import DescriptionIcon from '@mui/icons-material/Description';
import EditIcon from '@mui/icons-material/Edit';
import EventIcon from '@mui/icons-material/Event';
import ChurchIcon from '@mui/icons-material/Church';
import VerifiedIcon from '@mui/icons-material/Verified';
import MenuBookIcon from '@mui/icons-material/MenuBook';
import GroupsIcon from '@mui/icons-material/Groups';
import ChildCareIcon from '@mui/icons-material/ChildCare';
import SchoolIcon from '@mui/icons-material/School';
import PersonIcon from '@mui/icons-material/Person';
import ActionButton from '@/shared/presentation/components/ActionButton';
import { InfoField } from '@/shared/presentation/components/InfoField';
import StatusIcon from '@/shared/presentation/components/StatusIcon';
import { DIALOG_CONTENT_SCROLL_SX } from '@/shared/presentation/theme/dialogStyles';
import { STATUS_PLANO_META } from '@/shared/utils/statusMeta/catequeseStatus';
import type { PlanoCatequese } from '@/contextos/catequese/domain/catequese';

interface Props {
  plano: PlanoCatequese | null;
  onClose: () => void;
  onEditar?: (p: PlanoCatequese) => void;
}

/** Ficha somente-leitura do Plano de Catequese (Cân. 776 CIC). */
export const PlanoCatequeseViewModal = ({ plano, onClose, onEditar }: Props) => {
  if (!plano) return null;
  const meta = STATUS_PLANO_META[plano.status];

  return (
    <Dialog open={Boolean(plano)} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>Detalhes do Plano de Catequese</DialogTitle>
      <DialogContent dividers sx={DIALOG_CONTENT_SCROLL_SX}>
        <Stack spacing={2.5}>
          <Card variant="outlined" sx={{ borderRadius: 2 }}>
            <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
              <Stack direction="row" spacing={1} sx={{ alignItems: 'center', justifyContent: 'space-between', mb: 2, flexWrap: 'wrap', gap: 1 }}>
                <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                  <MenuBookIcon color="primary" fontSize="small" />
                  <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'primary.main' }}>{plano.titulo}</Typography>
                </Stack>
                <StatusIcon {...meta} />
              </Stack>
              <Grid container spacing={2}>
                <Grid size={{ xs: 12, sm: 4 }}><InfoField label="Ano de referência" icon={<EventIcon fontSize="inherit" />} value={plano.anoReferencia} /></Grid>
                <Grid size={{ xs: 12, sm: 8 }}><InfoField label="Âmbito" icon={<ChurchIcon fontSize="inherit" />} value={plano.unidadeTerritorialNome} /></Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <InfoField label="Homologado por" icon={<VerifiedIcon fontSize="inherit" />} value={plano.homologadoPor ?? 'Pendente de homologação'} />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <InfoField
                    label="Data da homologação"
                    icon={<EventIcon fontSize="inherit" />}
                    value={plano.homologadoEmUtc ? new Date(plano.homologadoEmUtc).toLocaleString('pt-BR') : '—'}
                  />
                </Grid>
              </Grid>
            </CardContent>
          </Card>

          <Card variant="outlined" sx={{ borderRadius: 2 }}>
            <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
              <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 2 }}>
                <DescriptionIcon color="primary" fontSize="small" />
                <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'primary.main' }}>Diretrizes e Planejamento Pastoral</Typography>
              </Stack>
              <Grid container spacing={2}>
                <Grid size={{ xs: 12 }}><InfoField label="Diretrizes diocesanas" icon={<MenuBookIcon fontSize="inherit" />} value={plano.diretrizDiocesana || 'Não informado'} /></Grid>
                <Grid size={{ xs: 12 }}><InfoField label="Objetivos pastorais" icon={<DescriptionIcon fontSize="inherit" />} value={plano.objetivosPastorais || 'Não informado'} /></Grid>
                <Grid size={{ xs: 12, sm: 6 }}><InfoField label="Formação de catequistas (Cân. 780)" icon={<GroupsIcon fontSize="inherit" />} value={plano.planoFormacaoCatequistas || 'Não informado'} /></Grid>
                <Grid size={{ xs: 12, sm: 6 }}><InfoField label="Encontros com famílias (Cân. 774)" icon={<GroupsIcon fontSize="inherit" />} value={plano.planoEncontrosFamilias || 'Não informado'} /></Grid>
              </Grid>
            </CardContent>
          </Card>

          <Card variant="outlined" sx={{ borderRadius: 2 }}>
            <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
              <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 2 }}>
                <GroupsIcon color="primary" fontSize="small" />
                <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'primary.main' }}>Idades Referenciais (orientativas)</Typography>
              </Stack>
              <Grid container spacing={2}>
                <Grid size={{ xs: 12, sm: 4 }}><InfoField label="Infantil / 1ª Eucaristia" icon={<ChildCareIcon fontSize="inherit" />} value={`${plano.idadeMinimaInfantil} anos`} /></Grid>
                <Grid size={{ xs: 12, sm: 4 }}><InfoField label="Crisma de Jovens" icon={<SchoolIcon fontSize="inherit" />} value={`${plano.idadeMinimaCrisma} anos`} /></Grid>
                <Grid size={{ xs: 12, sm: 4 }}><InfoField label="Adultos / IVC" icon={<PersonIcon fontSize="inherit" />} value={`${plano.idadeMinimaAdultos} anos`} /></Grid>
              </Grid>
            </CardContent>
          </Card>
        </Stack>
      </DialogContent>
      <DialogActions>
        <ActionButton title="Fechar" color="secondary" icon={<CloseIcon />} onClick={onClose} />
        {onEditar && (
          <ActionButton title="Editar plano" label="Editar" variant="outlined" color="primary" icon={<EditIcon />} onClick={() => { onClose(); onEditar(plano); }} />
        )}
      </DialogActions>
    </Dialog>
  );
};
