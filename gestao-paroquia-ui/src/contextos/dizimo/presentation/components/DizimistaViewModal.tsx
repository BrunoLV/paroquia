import {
  Card,
  CardContent,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  Skeleton,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import PersonIcon from '@mui/icons-material/Person';
import ChurchIcon from '@mui/icons-material/Church';
import EventIcon from '@mui/icons-material/Event';
import PaymentsIcon from '@mui/icons-material/Payments';
import BadgeIcon from '@mui/icons-material/Badge';
import CakeIcon from '@mui/icons-material/Cake';
import FavoriteIcon from '@mui/icons-material/Favorite';
import CardGiftcardIcon from '@mui/icons-material/CardGiftcard';
import EmailIcon from '@mui/icons-material/Email';
import PhoneIcon from '@mui/icons-material/Phone';
import ActionButton from '@/shared/presentation/components/ActionButton';
import { InfoField } from '@/shared/presentation/components/InfoField';
import StatusIcon from '@/shared/presentation/components/StatusIcon';
import { DIALOG_CONTENT_SCROLL_SX } from '@/shared/presentation/theme/dialogStyles';
import { useDizimistaDetalhe } from '@/contextos/dizimo/presentation/hooks/useDizimo';
import { GradeAssiduidade12Meses } from './GradeAssiduidade12Meses';
import {
  getSituacaoAssiduidadeMeta,
  getStatusDevolucaoMeta,
  getStatusDizimistaMeta,
  MEIO_DEVOLUCAO_LABELS,
  TIPO_DEVOLUCAO_LABELS,
} from '@/shared/utils/statusMeta/dizimoStatus';
import { formatarMoeda } from '@/contextos/dizimo/presentation/utils/dizimoExport';

interface DizimistaViewModalProps {
  dizimistaId: string | null;
  onClose: () => void;
  onRegistrarDevolucao?: (dizimistaId: string) => void;
}

/** Ficha completa do dizimista com grade visual de assiduidade (12 meses) e histórico de devoluções. */
export const DizimistaViewModal = ({ dizimistaId, onClose, onRegistrarDevolucao }: DizimistaViewModalProps) => {
  const { data, isLoading } = useDizimistaDetalhe(dizimistaId);
  const dz = data?.dizimista;

  return (
    <Dialog open={Boolean(dizimistaId)} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>Ficha do dizimista</DialogTitle>
      <DialogContent dividers sx={DIALOG_CONTENT_SCROLL_SX}>
        {isLoading || !dz ? (
          <Stack spacing={2.5}>
            <Skeleton variant="rounded" height={120} />
            <Skeleton variant="rounded" height={160} />
          </Stack>
        ) : (
          <Stack spacing={2.5}>
            <Card variant="outlined" sx={{ borderRadius: 2 }}>
              <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 2, flexWrap: 'wrap', gap: 1 }}>
                  <PersonIcon color="primary" fontSize="small" />
                  <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'primary.main', flexGrow: 1 }}>
                    {dz.nomeExibicao}
                  </Typography>
                  <StatusIcon {...getStatusDizimistaMeta(dz.status)} />
                  <StatusIcon {...getSituacaoAssiduidadeMeta(dz.situacaoAssiduidade)} />
                </Stack>
                <Grid container spacing={2}>
                  <Grid size={{ xs: 12, sm: 4 }}>
                    <InfoField label="Código" icon={<BadgeIcon fontSize="inherit" />} value={dz.codigoDizimista} />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 4 }}>
                    <InfoField label="Comunidade" icon={<ChurchIcon fontSize="inherit" />} value={dz.unidadeNome} />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 4 }}>
                    <InfoField label="Adesão" icon={<EventIcon fontSize="inherit" />} value={dz.dataAdesao} />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 4 }}>
                    <InfoField label="Dia preferencial" icon={<EventIcon fontSize="inherit" />} value={dz.diaPreferencial ? `Dia ${dz.diaPreferencial}` : '—'} />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 4 }}>
                    <InfoField label="Compromisso referencial" icon={<PaymentsIcon fontSize="inherit" />} value={dz.incluiValoresFinanceiros ? formatarMoeda(dz.valorCompromisso) : 'Restrito'} />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 4 }}>
                    <InfoField label="Meio preferencial" icon={<PaymentsIcon fontSize="inherit" />} value={dz.meioPreferencial ? MEIO_DEVOLUCAO_LABELS[dz.meioPreferencial] : '—'} />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <InfoField label="E-mail" icon={<EmailIcon fontSize="inherit" />} value={dz.emailContato || '—'} />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <InfoField label="Celular" icon={<PhoneIcon fontSize="inherit" />} value={dz.celularContato || '—'} />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 4 }}>
                    <InfoField label="Intenção de aniversário" icon={<CakeIcon fontSize="inherit" />} value={dz.autorizarIntencaoAniversario ? 'Autorizado' : 'Não autorizado'} />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 4 }}>
                    <InfoField label="Aniversário de matrimônio" icon={<FavoriteIcon fontSize="inherit" />} value={dz.dataAniversarioMatrimonio || '—'} />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 4 }}>
                    <InfoField label="Participação em sorteios" icon={<CardGiftcardIcon fontSize="inherit" />} value={dz.autorizarParticipacaoSorteio ? 'Autorizado' : 'Não autorizado'} />
                  </Grid>
                </Grid>
              </CardContent>
            </Card>

            <Card variant="outlined" sx={{ borderRadius: 2 }}>
              <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                <GradeAssiduidade12Meses historico12Meses={data.historico12Meses} />
              </CardContent>
            </Card>

            <Card variant="outlined" sx={{ borderRadius: 2 }}>
              <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'primary.main', mb: 1.5 }}>
                  Histórico de devoluções ({data.devolucoes.length})
                </Typography>
                {data.devolucoes.length === 0 ? (
                  <Typography variant="body2" color="text.secondary">
                    Nenhuma devolução registrada até o momento.
                  </Typography>
                ) : (
                  <TableContainer>
                    <Table size="small">
                      <TableHead>
                        <TableRow sx={{ bgcolor: 'action.hover' }}>
                          <TableCell>Recibo</TableCell>
                          <TableCell>Competência</TableCell>
                          <TableCell>Tipo</TableCell>
                          <TableCell>Meio</TableCell>
                          {dz.incluiValoresFinanceiros && <TableCell align="right">Valor</TableCell>}
                          <TableCell>Status</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {data.devolucoes.map((dev) => (
                          <TableRow key={dev.id}>
                            <TableCell>{dev.numeroRecibo}</TableCell>
                            <TableCell>{dev.competencia}</TableCell>
                            <TableCell>{TIPO_DEVOLUCAO_LABELS[dev.tipoDevolucao]}</TableCell>
                            <TableCell>{MEIO_DEVOLUCAO_LABELS[dev.meioPagamento]}</TableCell>
                            {dz.incluiValoresFinanceiros && <TableCell align="right">{formatarMoeda(dev.valor)}</TableCell>}
                            <TableCell><StatusIcon {...getStatusDevolucaoMeta(dev.status)} /></TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
                )}
              </CardContent>
            </Card>
          </Stack>
        )}
      </DialogContent>
      <DialogActions>
        <ActionButton title="Fechar" icon={<CloseIcon />} color="secondary" onClick={onClose} />
        {onRegistrarDevolucao && dz && dz.status === 'ATIVO' && (
          <ActionButton
            title="Registrar devolução"
            icon={<PaymentsIcon />}
            color="primary"
            variant="outlined"
            onClick={() => onRegistrarDevolucao(dz.id)}
          />
        )}
      </DialogActions>
    </Dialog>
  );
};
