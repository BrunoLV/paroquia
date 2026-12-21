import {
  Card,
  CardContent,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  Stack,
  Typography,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import PrintIcon from '@mui/icons-material/Print';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
import PersonIcon from '@mui/icons-material/Person';
import ChurchIcon from '@mui/icons-material/Church';
import EventIcon from '@mui/icons-material/Event';
import PaymentsIcon from '@mui/icons-material/Payments';
import ActionButton from '@/shared/presentation/components/ActionButton';
import { InfoField } from '@/shared/presentation/components/InfoField';
import StatusIcon from '@/shared/presentation/components/StatusIcon';
import { DIALOG_CONTENT_SCROLL_SX } from '@/shared/presentation/theme/dialogStyles';
import type { DevolucaoDizimo } from '@/contextos/dizimo/domain/dizimo';
import { getStatusDevolucaoMeta, MEIO_DEVOLUCAO_LABELS, TIPO_DEVOLUCAO_LABELS } from '@/shared/utils/statusMeta/dizimoStatus';
import { formatarMoeda } from '@/contextos/dizimo/presentation/utils/dizimoExport';

interface ReciboDevolucaoModalProps {
  devolucao: DevolucaoDizimo | null;
  onClose: () => void;
}

/** Comprovante / recibo de devolução voluntária de dízimo pronto para conferência ou impressão. */
export const ReciboDevolucaoModal = ({ devolucao, onClose }: ReciboDevolucaoModalProps) => (
  <Dialog open={Boolean(devolucao)} onClose={onClose} maxWidth="sm" fullWidth>
    <DialogTitle>Comprovante de devolução</DialogTitle>
    <DialogContent dividers sx={DIALOG_CONTENT_SCROLL_SX}>
      {devolucao && (
        <Card variant="outlined" sx={{ borderRadius: 2 }}>
          <CardContent sx={{ p: 2.5, '&:last-child': { pb: 2.5 } }}>
            <Stack spacing={2}>
              <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="subtitle1" sx={{ fontWeight: 700, color: 'primary.main' }}>
                  Recibo {devolucao.numeroRecibo}
                </Typography>
                <StatusIcon {...getStatusDevolucaoMeta(devolucao.status)} />
              </Stack>
              <Grid container spacing={2}>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <InfoField label="Dizimista" icon={<PersonIcon fontSize="inherit" />} value={`${devolucao.codigoDizimista} — ${devolucao.nomeDizimista}`} />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <InfoField label="Comunidade" icon={<ChurchIcon fontSize="inherit" />} value={devolucao.unidadeNome} />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <InfoField label="Competência" icon={<EventIcon fontSize="inherit" />} value={devolucao.competencia} />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <InfoField label="Data" icon={<EventIcon fontSize="inherit" />} value={devolucao.dataDevolucao} />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <InfoField label="Tipo / Meio" icon={<ReceiptLongIcon fontSize="inherit" />} value={`${TIPO_DEVOLUCAO_LABELS[devolucao.tipoDevolucao]} · ${MEIO_DEVOLUCAO_LABELS[devolucao.meioPagamento]}`} />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <InfoField label="Valor" icon={<PaymentsIcon fontSize="inherit" />} value={formatarMoeda(devolucao.valor)} />
                </Grid>
              </Grid>
              <Typography variant="caption" color="text.secondary">
                Contribuição espontânea, livre e voluntária (CNBB Doc. 106). Documento destinado ao controle interno e prestação de contas.
              </Typography>
            </Stack>
          </CardContent>
        </Card>
      )}
    </DialogContent>
    <DialogActions>
      <ActionButton title="Imprimir" icon={<PrintIcon />} color="primary" variant="outlined" onClick={() => window.print()} />
      <ActionButton title="Fechar" icon={<CloseIcon />} color="secondary" onClick={onClose} />
    </DialogActions>
  </Dialog>
);
