import SearchableSelect from '@/shared/presentation/components/SearchableSelect';
import CloseIcon from '@mui/icons-material/Close';
import SaveIcon from '@mui/icons-material/Save';
import {
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  Grid,
  MenuItem,
  Stack,
  TextField,
} from '@mui/material';
import ActionButton from '@/shared/presentation/components/ActionButton';
import { DIALOG_CONTENT_SCROLL_SX } from '@/shared/presentation/theme/dialogStyles';
import { Projeto } from '@/shared/domain/types/types';

interface OrganizacaoOption {
  id: string;
  nome: string;
}

interface ProjetoFormModalProps {
  open: boolean;
  isEditMode: boolean;
  formNome: string;
  formDescricao: string;
  formOrgId: string;
  formInicio: string;
  formFim: string;
  formStatus: Projeto['status'];
  organizacoes: OrganizacaoOption[];
  onClose: () => void;
  onSave: () => void;
  onNomeChange: (value: string) => void;
  onDescricaoChange: (value: string) => void;
  onOrgIdChange: (value: string) => void;
  onInicioChange: (value: string) => void;
  onFimChange: (value: string) => void;
  onStatusChange: (value: Projeto['status']) => void;
}

/** Modal unificado de criação e edição de projetos paroquiais. */
export const ProjetoFormModal = ({
  open,
  isEditMode,
  formNome,
  formDescricao,
  formOrgId,
  formInicio,
  formFim,
  formStatus,
  organizacoes,
  onClose,
  onSave,
  onNomeChange,
  onDescricaoChange,
  onOrgIdChange,
  onInicioChange,
  onFimChange,
  onStatusChange,
}: ProjetoFormModalProps) => (
  <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSave();
      }}
      noValidate
    >
      <DialogTitle>{isEditMode ? 'Editar Projeto' : 'Cadastrar Projeto'}</DialogTitle>
      <DialogContent dividers sx={DIALOG_CONTENT_SCROLL_SX}>
        <Stack spacing={2.5} sx={{ mt: 1 }}>
          <TextField
            label="Nome do Projeto"
            required
            fullWidth
            value={formNome}
            onChange={(e) => onNomeChange(e.target.value)}
            slotProps={{ htmlInput: { maxLength: 160 } }}
            size="small"
          />

          <TextField
            label="Descrição"
            fullWidth
            multiline
            rows={3}
            value={formDescricao}
            onChange={(e) => onDescricaoChange(e.target.value)}
            slotProps={{ htmlInput: { maxLength: 2000 } }}
            size="small"
          />

          <FormControl fullWidth required size="small">
            <SearchableSelect
              labelId="org-responsavel-label"
              id="org-responsavel-select"
              value={formOrgId}
              label="Organização Responsável"
              onChange={(e) => onOrgIdChange(e.target.value)}
            >
              {organizacoes.map((org) => (
                <MenuItem key={org.id} value={org.id}>
                  {org.nome}
                </MenuItem>
              ))}
            </SearchableSelect>
          </FormControl>

          <Grid container spacing={2}>
            <Grid size={{ xs: 6 }}>
              <TextField
                label="Data de Início"
                type="date"
                required
                fullWidth
                value={formInicio}
                onChange={(e) => onInicioChange(e.target.value)}
                slotProps={{ inputLabel: { shrink: true } }}
                size="small"
              />
            </Grid>
            <Grid size={{ xs: 6 }}>
              <TextField
                label="Data de Término"
                type="date"
                required
                fullWidth
                value={formFim}
                onChange={(e) => onFimChange(e.target.value)}
                slotProps={{ inputLabel: { shrink: true } }}
                size="small"
              />
            </Grid>
          </Grid>

          {isEditMode && (
            <FormControl fullWidth size="small">
              <SearchableSelect
                labelId="status-label"
                value={formStatus}
                label="Status"
                onChange={(e) => onStatusChange(e.target.value as Projeto['status'])}
              >
                <MenuItem value="ABERTO">Aberto</MenuItem>
                <MenuItem value="EM_ANDAMENTO">Em Andamento</MenuItem>
                <MenuItem value="CANCELADO">Cancelado</MenuItem>
                <MenuItem value="CONCLUIDO">Concluído</MenuItem>
              </SearchableSelect>
            </FormControl>
          )}
        </Stack>
      </DialogContent>
      <DialogActions>
        <ActionButton title="Cancelar" icon={<CloseIcon />} onClick={onClose} color="secondary" />
        <ActionButton title="Salvar" icon={<SaveIcon />} type="submit" color="primary" />
      </DialogActions>
    </form>
  </Dialog>
);
