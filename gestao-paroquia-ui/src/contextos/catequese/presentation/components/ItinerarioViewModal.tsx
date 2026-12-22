import { Card, CardContent, Chip, Dialog, DialogActions, DialogContent, DialogTitle, Grid, Stack, Typography } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import CategoryIcon from '@mui/icons-material/Category';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import DescriptionIcon from '@mui/icons-material/Description';
import EditIcon from '@mui/icons-material/Edit';
import MenuBookIcon from '@mui/icons-material/MenuBook';
import AutoStoriesIcon from '@mui/icons-material/AutoStories';
import BadgeIcon from '@mui/icons-material/Badge';
import ActionButton from '@/shared/presentation/components/ActionButton';
import { InfoField } from '@/shared/presentation/components/InfoField';
import StatusIcon from '@/shared/presentation/components/StatusIcon';
import { DIALOG_CONTENT_SCROLL_SX } from '@/shared/presentation/theme/dialogStyles';
import {
  MODALIDADE_LABELS,
  MODELO_ITINERARIO_META,
  TAREFA_CATEQUESE_LABELS,
  TEMPO_CATECUMENAL_LABELS,
  TIPO_MATERIAL_LABELS,
} from '@/shared/utils/statusMeta/catequeseStatus';
import type { ItinerarioCatequetico } from '@/contextos/catequese/domain/catequese';

interface Props {
  itinerario: ItinerarioCatequetico | null;
  onClose: () => void;
  onEditar?: (i: ItinerarioCatequetico) => void;
}

/** Ficha somente-leitura do Itinerário Catequético com materiais impressos, etapas e conteúdos. */
export const ItinerarioViewModal = ({ itinerario, onClose, onEditar }: Props) => {
  if (!itinerario) return null;
  const modeloMeta = MODELO_ITINERARIO_META[itinerario.modeloItinerario];

  return (
    <Dialog open={Boolean(itinerario)} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>Detalhes do Itinerário Catequético</DialogTitle>
      <DialogContent dividers sx={DIALOG_CONTENT_SCROLL_SX}>
        <Stack spacing={2.5}>
          <Card variant="outlined" sx={{ borderRadius: 2 }}>
            <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
              <Stack direction="row" spacing={1} sx={{ alignItems: 'center', justifyContent: 'space-between', mb: 2, flexWrap: 'wrap', gap: 1 }}>
                <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                  <AutoStoriesIcon color="primary" fontSize="small" />
                  <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'primary.main' }}>{itinerario.nome}</Typography>
                </Stack>
                <StatusIcon {...modeloMeta} />
              </Stack>
              <Grid container spacing={2}>
                <Grid size={{ xs: 12, sm: 4 }}><InfoField label="Código" icon={<BadgeIcon fontSize="inherit" />} value={itinerario.codigo} /></Grid>
                <Grid size={{ xs: 12, sm: 4 }}><InfoField label="Modalidade" icon={<CategoryIcon fontSize="inherit" />} value={MODALIDADE_LABELS[itinerario.modalidade]} /></Grid>
                <Grid size={{ xs: 12, sm: 4 }}><InfoField label="Situação" icon={<CheckCircleIcon fontSize="inherit" />} value={<Chip size="small" label={itinerario.ativo ? 'Ativo' : 'Inativo'} color={itinerario.ativo ? 'success' : 'default'} />} /></Grid>
                <Grid size={{ xs: 12 }}><InfoField label="Descrição pedagógico-pastoral" icon={<DescriptionIcon fontSize="inherit" />} value={itinerario.descricao || 'Não informado'} /></Grid>
              </Grid>
            </CardContent>
          </Card>

          <Card variant="outlined" sx={{ borderRadius: 2 }}>
            <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
              <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 2 }}>
                <MenuBookIcon color="primary" fontSize="small" />
                <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'primary.main' }}>Materiais Impressos e Subsídios ({itinerario.materiais.length})</Typography>
              </Stack>
              <Stack spacing={1.5}>
                {itinerario.materiais.map((m, idx) => (
                  <Card key={m.id ?? idx} variant="outlined" sx={{ p: 1.5, borderRadius: 2 }}>
                    <Typography variant="body2" sx={{ fontWeight: 700 }}>{m.titulo}</Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                      {TIPO_MATERIAL_LABELS[m.tipoMaterial]}
                      {m.editora ? ` · ${m.editora}` : ''}
                      {m.autorOrganizador ? ` · ${m.autorOrganizador}` : ''}
                      {m.edicaoIsbn ? ` · ${m.edicaoIsbn}` : ''}
                    </Typography>
                    {m.observacao && <Typography variant="body2" sx={{ mt: 0.5 }}>{m.observacao}</Typography>}
                  </Card>
                ))}
                {itinerario.materiais.length === 0 && (
                  <Typography variant="body2" color="text.secondary">Nenhum material impresso cadastrado.</Typography>
                )}
              </Stack>
            </CardContent>
          </Card>

          <Card variant="outlined" sx={{ borderRadius: 2 }}>
            <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
              <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 2 }}>
                <AutoStoriesIcon color="primary" fontSize="small" />
                <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'primary.main' }}>Etapas e Conteúdos Planejados ({itinerario.etapas.length})</Typography>
              </Stack>
              <Stack spacing={2}>
                {itinerario.etapas.map((e, ei) => (
                  <Card key={e.id ?? ei} variant="outlined" sx={{ p: 1.5, borderRadius: 2 }}>
                    <Stack direction="row" spacing={1} sx={{ alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1, mb: 1 }}>
                      <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>{e.ordem}. {e.nome}</Typography>
                      {e.tempoCatecumenal && <Chip size="small" variant="outlined" label={TEMPO_CATECUMENAL_LABELS[e.tempoCatecumenal]} />}
                    </Stack>
                    {e.descricao && <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>{e.descricao}</Typography>}
                    <Stack spacing={1}>
                      {e.conteudos.map((c, ci) => (
                        <Card key={c.id ?? ci} variant="outlined" sx={{ p: 1.25, borderRadius: 1.5, bgcolor: 'background.default' }}>
                          <Typography variant="body2" sx={{ fontWeight: 600 }}>{c.ordem}. {c.tema}</Typography>
                          <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                            {[
                              c.referenciaBiblica,
                              c.tarefaCatequese ? TAREFA_CATEQUESE_LABELS[c.tarefaCatequese] : null,
                              c.tempoCatecumenal ? TEMPO_CATECUMENAL_LABELS[c.tempoCatecumenal] : null,
                              c.ritoSugerido,
                            ].filter(Boolean).join(' · ') || 'Guia temático flexível'}
                          </Typography>
                          {c.objetivoPastoral && <Typography variant="body2" sx={{ mt: 0.5 }}>{c.objetivoPastoral}</Typography>}
                          {c.atividadeFamilia && (
                            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.25 }}>
                              Família: {c.atividadeFamilia}
                            </Typography>
                          )}
                        </Card>
                      ))}
                      {e.conteudos.length === 0 && <Typography variant="caption" color="text.secondary">Sem encontros cadastrados nesta etapa.</Typography>}
                    </Stack>
                  </Card>
                ))}
                {itinerario.etapas.length === 0 && (
                  <Typography variant="body2" color="text.secondary">Nenhuma etapa cadastrada.</Typography>
                )}
              </Stack>
            </CardContent>
          </Card>
        </Stack>
      </DialogContent>
      <DialogActions>
        <ActionButton title="Fechar" color="secondary" icon={<CloseIcon />} onClick={onClose} />
        {onEditar && (
          <ActionButton title="Editar itinerário" label="Editar" variant="outlined" color="primary" icon={<EditIcon />} onClick={() => { onClose(); onEditar(itinerario); }} />
        )}
      </DialogActions>
    </Dialog>
  );
};
