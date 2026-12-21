import { Alert, Card, CardContent, Chip, Dialog, DialogActions, DialogContent, DialogTitle, Grid, Stack, Typography } from '@mui/material';
import BadgeIcon from '@mui/icons-material/Badge';
import CancelIcon from '@mui/icons-material/Cancel';
import CategoryIcon from '@mui/icons-material/Category';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CloseIcon from '@mui/icons-material/Close';
import DescriptionIcon from '@mui/icons-material/Description';
import EventAvailableIcon from '@mui/icons-material/EventAvailable';
import GavelIcon from '@mui/icons-material/Gavel';
import MenuBookIcon from '@mui/icons-material/MenuBook';
import PercentIcon from '@mui/icons-material/Percent';
import PersonIcon from '@mui/icons-material/Person';
import ChurchIcon from '@mui/icons-material/Church';
import EventIcon from '@mui/icons-material/Event';
import GroupsIcon from '@mui/icons-material/Groups';
import ShieldIcon from '@mui/icons-material/Shield';
import WaterDropIcon from '@mui/icons-material/WaterDrop';
import ActionButton from '@/shared/presentation/components/ActionButton';
import { SACRAMENTO_DECLARADO_LABELS } from '@/shared/utils/statusMeta/sacramentos';
import { InfoField } from '@/shared/presentation/components/InfoField';
import StatusIcon from '@/shared/presentation/components/StatusIcon';
import { DIALOG_CONTENT_SCROLL_SX } from '@/shared/presentation/theme/dialogStyles';
import { CONDICAO_CATECUMENAL_LABELS, MODALIDADE_LABELS, STATUS_INSCRICAO_META } from '@/shared/utils/statusMeta/catequeseStatus';
import type { InscricaoCatequese } from '@/contextos/catequese/domain/catequese';

interface Props {
  inscricao: InscricaoCatequese | null;
  canDecidirTardia: boolean;
  onClose: () => void;
  onDecidirTardia?: (i: InscricaoCatequese) => void;
}

/** Ficha somente-leitura da Inscrição de Catequese (LGPD, Art. 14, discernimento e frequência). */
export const InscricaoCatequeseViewModal = ({ inscricao, canDecidirTardia, onClose, onDecidirTardia }: Props) => {
  if (!inscricao) return null;
  const meta = STATUS_INSCRICAO_META[inscricao.status];
  const f = inscricao.frequencia;

  return (
    <Dialog open={Boolean(inscricao)} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>Detalhes da Inscrição</DialogTitle>
      <DialogContent dividers sx={DIALOG_CONTENT_SCROLL_SX}>
        <Stack spacing={2.5}>
          <Card variant="outlined" sx={{ borderRadius: 2 }}>
            <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
              <Stack direction="row" spacing={1} sx={{ alignItems: 'center', justifyContent: 'space-between', mb: 2, flexWrap: 'wrap', gap: 1 }}>
                <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                  <PersonIcon color="primary" fontSize="small" />
                  <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'primary.main' }}>{inscricao.catequizandoNome}</Typography>
                </Stack>
                <StatusIcon {...meta} />
              </Stack>
              {inscricao.pendenciasSacramentais.length > 0 && (
                <Alert severity="warning" sx={{ mb: 2 }}>
                  Pendência de informação sacramental: {inscricao.pendenciasSacramentais.map((s) => SACRAMENTO_DECLARADO_LABELS[s]).join(', ')}
                  {' '}declarado(s) nesta inscrição e ainda não comprovado(s) no cadastro do fiel. A Secretaria deve ajustar o cadastro.
                </Alert>
              )}
              <Grid container spacing={2}>
                <Grid size={{ xs: 12, sm: 4 }}><InfoField label="Turma" icon={<GroupsIcon fontSize="inherit" />} value={inscricao.turmaNome ?? 'Fila de espera'} /></Grid>
                <Grid size={{ xs: 12, sm: 4 }}><InfoField label="Modalidade" icon={<CategoryIcon fontSize="inherit" />} value={MODALIDADE_LABELS[inscricao.modalidade]} /></Grid>
                <Grid size={{ xs: 12, sm: 4 }}><InfoField label="Comunidade" icon={<ChurchIcon fontSize="inherit" />} value={inscricao.unidadeTerritorialNome} /></Grid>
                <Grid size={{ xs: 12, sm: 4 }}><InfoField label="Data da inscrição" icon={<EventIcon fontSize="inherit" />} value={new Date(`${inscricao.dataInscricao}T12:00:00`).toLocaleDateString('pt-BR')} /></Grid>
                <Grid size={{ xs: 12, sm: 8 }}><InfoField label="Condição catecumenal" icon={<MenuBookIcon fontSize="inherit" />} value={CONDICAO_CATECUMENAL_LABELS[inscricao.condicaoCatecumenal]} /></Grid>
              </Grid>
            </CardContent>
          </Card>

          <Card variant="outlined" sx={{ borderRadius: 2 }}>
            <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
              <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 2 }}>
                <WaterDropIcon color="primary" fontSize="small" />
                <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'primary.main' }}>Situação Sacramental Prévia</Typography>
              </Stack>
              <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', gap: 1, mb: 2 }}>
                <Chip size="small" label={`Batizado: ${inscricao.jaBatizado ? 'Sim' : 'Não'}`} color={inscricao.jaBatizado ? 'success' : 'default'} />
                <Chip size="small" label={`1ª Eucaristia: ${inscricao.jaFezPrimeiraEucaristia ? 'Sim' : 'Não'}`} color={inscricao.jaFezPrimeiraEucaristia ? 'success' : 'default'} />
                <Chip size="small" label={`Crismado: ${inscricao.jaCrismado ? 'Sim' : 'Não'}`} color={inscricao.jaCrismado ? 'success' : 'default'} />
              </Stack>
              <Grid container spacing={2}>
                <Grid size={{ xs: 12, sm: 6 }}><InfoField label="Paróquia do Batismo" icon={<ChurchIcon fontSize="inherit" />} value={inscricao.paroquiaBatismo || '—'} /></Grid>
                <Grid size={{ xs: 12, sm: 6 }}><InfoField label="Diocese do Batismo" icon={<ChurchIcon fontSize="inherit" />} value={inscricao.dioceseBatismo || '—'} /></Grid>
              </Grid>
            </CardContent>
          </Card>

          <Card variant="outlined" sx={{ borderRadius: 2 }}>
            <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
              <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 2 }}>
                <ShieldIcon color="primary" fontSize="small" />
                <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'primary.main' }}>LGPD, Responsável Legal e Acompanhamento</Typography>
              </Stack>
              <Grid container spacing={2}>
                <Grid size={{ xs: 12, sm: 5 }}><InfoField label="Responsável legal" icon={<PersonIcon fontSize="inherit" />} value={inscricao.responsavelNome || 'Não aplicável / restrito'} /></Grid>
                <Grid size={{ xs: 12, sm: 4 }}><InfoField label="CPF (mascarado)" icon={<BadgeIcon fontSize="inherit" />} value={inscricao.responsavelCpfMascarado || '—'} /></Grid>
                <Grid size={{ xs: 12, sm: 3 }}><InfoField label="Parentesco" icon={<GroupsIcon fontSize="inherit" />} value={inscricao.parentescoResponsavel || '—'} /></Grid>
                <Grid size={{ xs: 12, sm: 4 }}>
                  <InfoField label="Consentimento LGPD" icon={<ShieldIcon fontSize="inherit" />} value={<Chip size="small" label={inscricao.consentimentoLgpdAceito ? 'Registrado' : 'Pendente'} color={inscricao.consentimentoLgpdAceito ? 'success' : 'warning'} />} />
                </Grid>
                <Grid size={{ xs: 12, sm: 8 }}><InfoField label="Adaptação pedagógica (Cân. 777, 4º)" icon={<DescriptionIcon fontSize="inherit" />} value={inscricao.necessidadeAdaptacaoPedagogica || 'Nenhuma informada'} /></Grid>
                <Grid size={{ xs: 12 }}><InfoField label="Observação de acompanhamento" icon={<DescriptionIcon fontSize="inherit" />} value={inscricao.observacaoAcompanhamento || '—'} /></Grid>
              </Grid>
            </CardContent>
          </Card>

          {inscricao.admissaoTardia && (
            <Card variant="outlined" sx={{ borderRadius: 2 }}>
              <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 2 }}>
                  <GavelIcon color="primary" fontSize="small" />
                  <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'primary.main' }}>Admissão Tardia & Discernimento Colegiado</Typography>
                </Stack>
                <Grid container spacing={2}>
                  <Grid size={{ xs: 12 }}><InfoField label="Contexto da família" icon={<DescriptionIcon fontSize="inherit" />} value={inscricao.motivoAdmissaoTardia || '—'} /></Grid>
                  <Grid size={{ xs: 12 }}><InfoField label="Parecer do discernimento" icon={<GavelIcon fontSize="inherit" />} value={inscricao.parecerDiscernimento || 'Aguardando decisão colegiada'} /></Grid>
                  <Grid size={{ xs: 12, sm: 6 }}><InfoField label="Registrado por" icon={<PersonIcon fontSize="inherit" />} value={inscricao.discernimentoDecididoPor || '—'} /></Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <InfoField label="Data da decisão" icon={<EventIcon fontSize="inherit" />} value={inscricao.discernimentoDecididoEmUtc ? new Date(inscricao.discernimentoDecididoEmUtc).toLocaleString('pt-BR') : '—'} />
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          )}

          <Card variant="outlined" sx={{ borderRadius: 2 }}>
            <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
              <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 2 }}>
                <EventAvailableIcon color="primary" fontSize="small" />
                <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'primary.main' }}>Frequência Pastoral (não punitiva)</Typography>
              </Stack>
              {f.atencaoPastoral && f.motivoAtencao && (
                <Alert severity="warning" sx={{ mb: 2 }}>{f.motivoAtencao}</Alert>
              )}
              <Grid container spacing={2}>
                <Grid size={{ xs: 6, sm: 3 }}><InfoField label="Participação" icon={<PercentIcon fontSize="inherit" />} value={`${f.percentualParticipacao}%`} /></Grid>
                <Grid size={{ xs: 6, sm: 3 }}><InfoField label="Presentes" icon={<CheckCircleIcon fontSize="inherit" />} value={f.presentes} /></Grid>
                <Grid size={{ xs: 6, sm: 3 }}><InfoField label="Justificadas" icon={<EventAvailableIcon fontSize="inherit" />} value={f.justificadas} /></Grid>
                <Grid size={{ xs: 6, sm: 3 }}><InfoField label="Ausentes" icon={<CancelIcon fontSize="inherit" />} value={f.ausentes} /></Grid>
              </Grid>
            </CardContent>
          </Card>
        </Stack>
      </DialogContent>
      <DialogActions>
        <ActionButton title="Fechar" color="secondary" icon={<CloseIcon />} onClick={onClose} />
        {canDecidirTardia && inscricao.status === 'EM_DISCERNIMENTO_ADMISSAO_TARDIA' && onDecidirTardia && (
          <ActionButton title="Registrar discernimento" color="primary" icon={<GavelIcon />} onClick={() => { onClose(); onDecidirTardia(inscricao); }} />
        )}
      </DialogActions>
    </Dialog>
  );
};
