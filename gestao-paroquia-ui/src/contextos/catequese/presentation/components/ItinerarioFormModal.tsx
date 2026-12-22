import { useEffect, useState } from 'react';
import { Box, Card, CardContent, Checkbox, Dialog, DialogActions, DialogContent, DialogTitle, FormControlLabel, Grid, MenuItem, Stack, TextField, Typography } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import CloseIcon from '@mui/icons-material/Close';
import DeleteIcon from '@mui/icons-material/Delete';
import SaveIcon from '@mui/icons-material/Save';
import MenuBookIcon from '@mui/icons-material/MenuBook';
import AutoStoriesIcon from '@mui/icons-material/AutoStories';
import ListAltIcon from '@mui/icons-material/ListAlt';
import ActionButton from '@/shared/presentation/components/ActionButton';
import IconActionButton from '@/shared/presentation/components/IconActionButton';
import SearchableSelect from '@/shared/presentation/components/SearchableSelect';
import { DIALOG_CONTENT_SCROLL_SX } from '@/shared/presentation/theme/dialogStyles';
import { MODALIDADE_LABELS, TIPO_MATERIAL_LABELS } from '@/shared/utils/statusMeta/catequeseStatus';
import type {
  EtapaItinerario,
  ItinerarioCatequetico,
  MaterialDidaticoItinerario,
  ModalidadeCatequese,
  ModeloItinerario,
  SalvarItinerarioPayload,
  TipoMaterialDidatico,
} from '@/contextos/catequese/domain/catequese';

interface Props {
  open: boolean;
  editing: ItinerarioCatequetico | null;
  isPending: boolean;
  onClose: () => void;
  onSave: (payload: SalvarItinerarioPayload, id?: string) => Promise<void>;
}

/** Modal de gestão do itinerário catequético (etapas, conteúdos e materiais impressos). */
export const ItinerarioFormModal = ({ open, editing, isPending, onClose, onSave }: Props) => {
  const [codigo, setCodigo] = useState('');
  const [nome, setNome] = useState('');
  const [modalidade, setModalidade] = useState<ModalidadeCatequese>('INFANTIL_EUCARISTIA');
  const [modeloItinerario, setModeloItinerario] = useState<ModeloItinerario>('IVC_RICA');
  const [descricao, setDescricao] = useState('');
  const [ativo, setAtivo] = useState(true);
  const [etapas, setEtapas] = useState<EtapaItinerario[]>([]);
  const [materiais, setMateriais] = useState<MaterialDidaticoItinerario[]>([]);
  const [erro, setErro] = useState('');

  useEffect(() => {
    if (!open) return;
    setCodigo(editing?.codigo ?? '');
    setNome(editing?.nome ?? '');
    setModalidade(editing?.modalidade ?? 'INFANTIL_EUCARISTIA');
    setModeloItinerario(editing?.modeloItinerario ?? 'IVC_RICA');
    setDescricao(editing?.descricao ?? '');
    setAtivo(editing?.ativo ?? true);
    setEtapas(editing?.etapas.map((e) => ({ ...e, conteudos: [...e.conteudos] })) ?? []);
    setMateriais(editing?.materiais.map((m) => ({ ...m })) ?? []);
    setErro('');
  }, [open, editing]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!codigo.trim() || !nome.trim()) {
      setErro('Código e nome do itinerário são obrigatórios.');
      return;
    }
    setErro('');
    await onSave({ codigo: codigo.trim(), nome: nome.trim(), modalidade, modeloItinerario, descricao, ativo, etapas, materiais }, editing?.id);
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>{editing ? 'Editar Itinerário Catequético' : 'Novo Itinerário Catequético'}</DialogTitle>
      <Box component="form" onSubmit={handleSubmit} noValidate>
        <DialogContent dividers sx={DIALOG_CONTENT_SCROLL_SX}>
          <Stack spacing={2.5}>
            <Card variant="outlined" sx={{ borderRadius: 2 }}>
              <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 2 }}>
                  <MenuBookIcon color="primary" fontSize="small" />
                  <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'primary.main' }}>Dados do Itinerário</Typography>
                </Stack>
                <Grid container spacing={2}>
                  <Grid size={{ xs: 12, sm: 4 }}>
                    <TextField size="small" fullWidth required label="Código" value={codigo} onChange={(e) => setCodigo(e.target.value)} error={Boolean(erro && !codigo.trim())} />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 8 }}>
                    <TextField size="small" fullWidth required label="Nome" value={nome} onChange={(e) => setNome(e.target.value)} error={Boolean(erro && !nome.trim())} helperText={erro || undefined} />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <SearchableSelect<ModalidadeCatequese> label="Modalidade" value={modalidade} onChange={(e) => setModalidade(e.target.value)}>
                      {(Object.keys(MODALIDADE_LABELS) as ModalidadeCatequese[]).map((m) => <MenuItem key={m} value={m}>{MODALIDADE_LABELS[m]}</MenuItem>)}
                    </SearchableSelect>
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <SearchableSelect<ModeloItinerario> label="Modelo pedagógico" value={modeloItinerario} onChange={(e) => setModeloItinerario(e.target.value)}>
                      <MenuItem value="IVC_RICA">IVC / RICA</MenuItem>
                      <MenuItem value="PLANEJAMENTO_PROPRIO">Planejamento Próprio</MenuItem>
                    </SearchableSelect>
                  </Grid>
                  <Grid size={{ xs: 12 }}>
                    <TextField size="small" fullWidth multiline minRows={2} label="Descrição" value={descricao} onChange={(e) => setDescricao(e.target.value)} />
                  </Grid>
                  <Grid size={{ xs: 12 }}>
                    <FormControlLabel control={<Checkbox checked={ativo} onChange={(_, v) => setAtivo(v)} />} label="Itinerário ativo para vínculo em turmas" />
                  </Grid>
                </Grid>
              </CardContent>
            </Card>

            <Card variant="outlined" sx={{ borderRadius: 2 }}>
              <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                  <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                    <AutoStoriesIcon color="primary" fontSize="small" />
                    <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'primary.main' }}>Materiais Impressos e Subsídios</Typography>
                  </Stack>
                  <ActionButton title="Adicionar material" size="small" variant="outlined" icon={<AddIcon />}
                    onClick={() => setMateriais((prev) => [...prev, { titulo: '', editora: '', tipoMaterial: 'LIVRO_CATEQUIZANDO' }])} />
                </Stack>
                <Stack spacing={1.5}>
                  {materiais.map((mat, idx) => (
                    <Grid key={idx} container spacing={2} sx={{ alignItems: 'center' }}>
                      <Grid size={{ xs: 12, sm: 4 }}>
                        <TextField size="small" fullWidth label="Título (ex.: Confirmados na Fé)" value={mat.titulo}
                          onChange={(e) => setMateriais((prev) => prev.map((x, i) => i === idx ? { ...x, titulo: e.target.value } : x))} />
                      </Grid>
                      <Grid size={{ xs: 12, sm: 3 }}>
                        <TextField size="small" fullWidth label="Editora (ex.: Editora Paulus)" value={mat.editora ?? ''}
                          onChange={(e) => setMateriais((prev) => prev.map((x, i) => i === idx ? { ...x, editora: e.target.value } : x))} />
                      </Grid>
                      <Grid size={{ xs: 10, sm: 4 }}>
                        <SearchableSelect<TipoMaterialDidatico> label="Tipo" value={mat.tipoMaterial}
                          onChange={(e) => setMateriais((prev) => prev.map((x, i) => i === idx ? { ...x, tipoMaterial: e.target.value } : x))}>
                          {(Object.keys(TIPO_MATERIAL_LABELS) as TipoMaterialDidatico[]).map((t) => <MenuItem key={t} value={t}>{TIPO_MATERIAL_LABELS[t]}</MenuItem>)}
                        </SearchableSelect>
                      </Grid>
                      <Grid size={{ xs: 2, sm: 1 }}>
                        <IconActionButton title="Remover material" color="error" icon={<DeleteIcon fontSize="small" />}
                          onClick={() => setMateriais((prev) => prev.filter((_, i) => i !== idx))} />
                      </Grid>
                    </Grid>
                  ))}
                  {materiais.length === 0 && (
                    <Typography variant="body2" color="text.secondary">Nenhum material impresso cadastrado.</Typography>
                  )}
                </Stack>
              </CardContent>
            </Card>

            <Card variant="outlined" sx={{ borderRadius: 2 }}>
              <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                  <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                    <ListAltIcon color="primary" fontSize="small" />
                    <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'primary.main' }}>Etapas e Conteúdos Planejados (guia flexível)</Typography>
                  </Stack>
                  <ActionButton title="Adicionar etapa" size="small" variant="outlined" icon={<AddIcon />}
                    onClick={() => setEtapas((prev) => [...prev, { ordem: prev.length + 1, nome: '', conteudos: [] }])} />
                </Stack>
                <Stack spacing={2}>
                  {etapas.map((etapa, ei) => (
                    <Card key={ei} variant="outlined" sx={{ p: 1.5, borderRadius: 2 }}>
                      <Stack spacing={1.5}>
                        <Grid container spacing={2} sx={{ alignItems: 'center' }}>
                          <Grid size={{ xs: 3, sm: 2 }}>
                            <TextField size="small" type="number" fullWidth label="Ordem" value={etapa.ordem}
                              onChange={(e) => setEtapas((prev) => prev.map((x, i) => i === ei ? { ...x, ordem: Number(e.target.value) } : x))} />
                          </Grid>
                          <Grid size={{ xs: 7, sm: 9 }}>
                            <TextField size="small" fullWidth label="Nome da etapa" value={etapa.nome}
                              onChange={(e) => setEtapas((prev) => prev.map((x, i) => i === ei ? { ...x, nome: e.target.value } : x))} />
                          </Grid>
                          <Grid size={{ xs: 2, sm: 1 }}>
                            <IconActionButton title="Remover etapa" color="error" icon={<DeleteIcon fontSize="small" />}
                              onClick={() => setEtapas((prev) => prev.filter((_, i) => i !== ei))} />
                          </Grid>
                        </Grid>
                        {etapa.conteudos.map((c, ci) => (
                          <Grid key={ci} container spacing={2} sx={{ alignItems: 'center', pl: 1 }}>
                            <Grid size={{ xs: 10, sm: 7 }}>
                              <TextField size="small" fullWidth label={`Encontro ${c.ordem} — Tema`} value={c.tema}
                                onChange={(e) => setEtapas((prev) => prev.map((x, i) => i === ei ? { ...x, conteudos: x.conteudos.map((y, j) => j === ci ? { ...y, tema: e.target.value } : y) } : x))} />
                            </Grid>
                            <Grid size={{ xs: 10, sm: 4 }}>
                              <TextField size="small" fullWidth label="Ref. Bíblica / CIC" value={c.referenciaBiblica ?? ''}
                                onChange={(e) => setEtapas((prev) => prev.map((x, i) => i === ei ? { ...x, conteudos: x.conteudos.map((y, j) => j === ci ? { ...y, referenciaBiblica: e.target.value } : y) } : x))} />
                            </Grid>
                            <Grid size={{ xs: 2, sm: 1 }}>
                              <IconActionButton title="Remover conteúdo" color="error" icon={<DeleteIcon fontSize="small" />}
                                onClick={() => setEtapas((prev) => prev.map((x, i) => i === ei ? { ...x, conteudos: x.conteudos.filter((_, j) => j !== ci) } : x))} />
                            </Grid>
                          </Grid>
                        ))}
                        <Box>
                          <ActionButton title="Adicionar conteúdo" label="Adicionar encontro ao roteiro" size="small" icon={<AddIcon />}
                            onClick={() => setEtapas((prev) => prev.map((x, i) => i === ei ? { ...x, conteudos: [...x.conteudos, { ordem: x.conteudos.length + 1, tema: '' }] } : x))} />
                        </Box>
                      </Stack>
                    </Card>
                  ))}
                  {etapas.length === 0 && (
                    <Typography variant="body2" color="text.secondary">Nenhuma etapa cadastrada ainda.</Typography>
                  )}
                </Stack>
              </CardContent>
            </Card>
          </Stack>
        </DialogContent>
        <DialogActions>
          <ActionButton title="Cancelar" icon={<CloseIcon />} color="secondary" onClick={onClose} />
          <ActionButton title="Salvar itinerário" label="Salvar" type="submit" icon={<SaveIcon />} disabled={isPending} />
        </DialogActions>
      </Box>
    </Dialog>
  );
};
