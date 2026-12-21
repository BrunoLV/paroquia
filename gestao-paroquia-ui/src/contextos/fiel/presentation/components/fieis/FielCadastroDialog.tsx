import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useNotification } from '@/shared/presentation/context/NotificationContext';
import { extractErrorMessage } from '@/shared/utils/errorUtils';
import { getUnidadesTerritoriais } from '@/contextos/organizacao/infrastructure/http/unidadesTerritoriais';
import { createFiel, getFiel, updateFiel } from '@/contextos/fiel/infrastructure/http/fieis';
import type { CreateFielPayload, Fiel, UpdateFielPayload } from '@/shared/domain/types/types';
import { FielFormModal } from './FielFormModal';

interface Props {
  open: boolean;
  /** `null` = novo cadastro; id = edição do cadastro existente. */
  fielId: string | null;
  onClose: () => void;
  /** Notifica o chamador apenas com o id: os dados civis permanecem exclusivamente no módulo fiel. */
  onSaved: (fielId: string) => void;
}

/**
 * Cadastro/edição de Fiel reutilizável por outros módulos (ex.: catequese) sem copiar dados civis:
 * toda a persistência e regra civil ficam aqui, o chamador só recebe o id do fiel salvo.
 */
export const FielCadastroDialog = ({ open, fielId, onClose, onSaved }: Props) => {
  const queryClient = useQueryClient();
  const { showSuccess, showError } = useNotification();
  const { data: unidades = [] } = useQuery({ queryKey: ['unidadesTerritoriais'], queryFn: getUnidadesTerritoriais, enabled: open });
  const { data: detalhe } = useQuery({ queryKey: ['fiel', fielId], queryFn: () => getFiel(fielId!), enabled: open && Boolean(fielId) });

  const salvar = useMutation({
    mutationFn: (payload: CreateFielPayload | UpdateFielPayload) => (
      fielId ? updateFiel(fielId, payload as UpdateFielPayload) : createFiel(payload as CreateFielPayload)
    ),
    onSuccess: (salvo: Fiel) => {
      const id = fielId ?? salvo.fielId ?? salvo.id;
      queryClient.invalidateQueries({ queryKey: ['fieis'] });
      queryClient.invalidateQueries({ queryKey: ['fiel', id] });
      showSuccess(fielId ? 'Cadastro do fiel atualizado.' : 'Fiel cadastrado.');
      onSaved(id);
    },
    onError: (err: unknown) => showError(extractErrorMessage(err, 'Erro ao salvar cadastro do fiel.')),
  });

  // Em edição só abre com o detalhe carregado, para não exibir (nem salvar) um formulário vazio.
  if (fielId && !detalhe) return null;

  return (
    <FielFormModal
      open={open}
      fiel={fielId ? detalhe : null}
      unidades={unidades}
      isPending={salvar.isPending}
      onClose={onClose}
      onSave={(payload) => salvar.mutate(payload)}
    />
  );
};
