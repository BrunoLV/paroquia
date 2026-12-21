import { Card, CardContent, Chip, Dialog, DialogActions, DialogContent, DialogTitle, Grid, Paper, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography } from '@mui/material';
import CategoryIcon from '@mui/icons-material/Category';
import CloseIcon from '@mui/icons-material/Close';
import DescriptionIcon from '@mui/icons-material/Description';
import EventAvailableIcon from '@mui/icons-material/EventAvailable';
import MenuBookIcon from '@mui/icons-material/MenuBook';
import PrintIcon from '@mui/icons-material/Print';
import EventIcon from '@mui/icons-material/Event';
import ChurchIcon from '@mui/icons-material/Church';
import GroupsIcon from '@mui/icons-material/Groups';
import ActionButton from '@/shared/presentation/components/ActionButton';
import { InfoField } from '@/shared/presentation/components/InfoField';
import StatusIcon from '@/shared/presentation/components/StatusIcon';
import { DIALOG_CONTENT_SCROLL_SX } from '@/shared/presentation/theme/dialogStyles';
import { imprimirCertificadoPrimeiraEucaristia } from '@/contextos/catequese/presentation/utils/catequeseExport';
import { STATUS_CELEBRACAO_META, TIPO_CELEBRACAO_LABELS } from '@/shared/utils/statusMeta/catequeseStatus';
import type { CelebracaoCatequese } from '@/contextos/catequese/domain/catequese';

interface Props {
  celebracao: CelebracaoCatequese | null;
  canGerarRascunhos: boolean;
  onClose: () => void;
  onGerarRascunhos?: (id: string) => void;
}

/** Ficha somente-leitura da Celebração / Rito Catecumenal com participantes e ações sacramentais. */
export const CelebracaoCatequeseViewModal = ({ celebracao, canGerarRascunhos, onClose, onGerarRascunhos }: Props) => {
  if (!celebracao) return null;
  const meta = STATUS_CELEBRACAO_META[celebracao.status];

  return (
    <Dialog open={Boolean(celebracao)} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>Detalhes da Celebração / Rito</DialogTitle>
      <DialogContent dividers sx={DIALOG_CONTENT_SCROLL_SX}>
        <Stack spacing={2.5}>
          <Card variant="outlined" sx={{ borderRadius: 2 }}>
            <CardContent>
              <Stack direction="row" spacing={1} sx={{ alignItems: 'center', justifyContent: 'space-between', mb: 2, flexWrap: 'wrap', gap: 1 }}>
                <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                  <EventIcon color="primary" fontSize="small" />
                  <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'primary.main' }}>{celebracao.titulo}</Typography>
                </Stack>
                <StatusIcon {...meta} />
              </Stack>
              <Grid container spacing={2}>
                <Grid size={{ xs: 12, sm: 4 }}><InfoField label="Tipo" icon={<CategoryIcon fontSize="inherit" />} value={TIPO_CELEBRACAO_LABELS[celebracao.tipoCelebracao]} /></Grid>
                <Grid size={{ xs: 12, sm: 4 }}><InfoField label="Data / Hora" icon={<EventIcon fontSize="inherit" />} value={new Date(celebracao.dataHoraInicioUtc).toLocaleString('pt-BR')} /></Grid>
                <Grid size={{ xs: 12, sm: 4 }}><InfoField label="Calendário oficial" icon={<EventAvailableIcon fontSize="inherit" />} value={celebracao.eventoCalendarioId ? 'Sincronizado' : 'Pendente'} /></Grid>
                <Grid size={{ xs: 12, sm: 6 }}><InfoField label="Turma" icon={<GroupsIcon fontSize="inherit" />} value={celebracao.turmaNome} /></Grid>
                <Grid size={{ xs: 12, sm: 6 }}><InfoField label="Comunidade" icon={<ChurchIcon fontSize="inherit" />} value={celebracao.unidadeTerritorialNome} /></Grid>
                <Grid size={{ xs: 12 }}><InfoField label="Observações litúrgicas" icon={<DescriptionIcon fontSize="inherit" />} value={celebracao.observacoesLiturgicas || '—'} /></Grid>
              </Grid>
            </CardContent>
          </Card>

          <Card variant="outlined" sx={{ borderRadius: 2 }}>
            <CardContent>
              <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 2 }}>
                <GroupsIcon color="primary" fontSize="small" />
                <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'primary.main' }}>Participantes ({celebracao.participantes.length})</Typography>
              </Stack>
              <TableContainer component={Paper} variant="outlined">
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Catequizando</TableCell>
                      <TableCell>Padrinho / Madrinha</TableCell>
                      <TableCell>Presença</TableCell>
                      <TableCell>Assento em Sacramentos</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {celebracao.participantes.map((p) => (
                      <TableRow key={p.id}>
                        <TableCell>{p.catequizandoNome}</TableCell>
                        <TableCell>{p.padrinhoNome || '—'}</TableCell>
                        <TableCell>
                          <Chip size="small" label={p.presenteNaCelebracao ? 'Confirmada' : 'Pendente'} color={p.presenteNaCelebracao ? 'success' : 'default'} />
                        </TableCell>
                        <TableCell>
                          <Chip size="small" label={p.assentoSacramentalId ? 'Rascunho criado' : 'Não gerado'} color={p.assentoSacramentalId ? 'success' : 'default'} />
                        </TableCell>
                      </TableRow>
                    ))}
                    {celebracao.participantes.length === 0 && (
                      <TableRow><TableCell colSpan={4} align="center">Nenhum participante vinculado.</TableCell></TableRow>
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        </Stack>
      </DialogContent>
      <DialogActions>
        {celebracao.tipoCelebracao === 'PRIMEIRA_EUCARISTIA' && celebracao.participantes.length > 0 && (
          <ActionButton
            title="Certificado pastoral (1ª Eucaristia)"
            label="Certificados 1ª Eucaristia"
            variant="outlined"
            color="primary"
            icon={<PrintIcon />}
            onClick={() => celebracao.participantes.forEach((p) => imprimirCertificadoPrimeiraEucaristia(celebracao, p.catequizandoNome))}
          />
        )}
        {canGerarRascunhos && celebracao.permiteGerarRascunhoAssento && celebracao.participantes.length > 0 && onGerarRascunhos && (
          <ActionButton
            title="Gerar rascunhos em Sacramentos"
            label="Gerar rascunhos em Sacramentos"
            variant="contained"
            color="primary"
            icon={<MenuBookIcon />}
            onClick={() => onGerarRascunhos(celebracao.id)}
          />
        )}
        <ActionButton title="Fechar" label="Fechar" color="secondary" icon={<CloseIcon />} onClick={onClose} />
      </DialogActions>
    </Dialog>
  );
};
