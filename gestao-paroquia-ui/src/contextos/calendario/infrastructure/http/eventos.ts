import apiClient from '@/shared/infrastructure/http/client';
import { Evento, ReservaConflitoDetalhe } from '@/shared/domain/types/types';
import { RecurrenceRule } from '@/contextos/calendario/presentation/components/FormularioRecorrencia';

export interface ListEventosParams {
  dataInicio?: string;
  dataFim?: string;
  organizacaoIds?: string[];
  categoria?: string;
  size?: number;
  sort?: string;
}

export interface EventoMutacaoResponse {
  id?: string;
  status?: string;
  solicitacaoAprovacaoId?: string;
}

/**
 * Busca os eventos do calendário dentro de um intervalo de datas, opcionalmente
 * filtrados por organização(ões). Fixa `size=200` (o backend pagina, mas a UI de
 * calendário carrega o intervalo inteiro de uma vez) e serializa `organizacaoIds`
 * sem índices (`?organizacaoIds=a&organizacaoIds=b`, via `paramsSerializer: { indexes: null }`)
 * para compatibilidade com o binding de array do Spring.
 *
 * Cada `Evento` retornado pode carregar sinais de conflito de agenda
 * (`estadoConflito`/`motivoConflito`) e de aprovação pendente (`aprovacaoPendenteId`,
 * `tipoSolicitacaoPendente`, `tipoAcaoPendente`) quando o evento está bloqueado por
 * uma solicitação em andamento — a UI usa esses campos para sinalizar o estado do
 * evento sem precisar de uma segunda chamada.
 *
 * A resposta do backend pode vir paginada (`{ content: [...] }`) ou como array puro;
 * esta função normaliza ambos os formatos, retornando `[]` se nenhum for reconhecido.
 * @param params Intervalo (`dataInicio`/`dataFim`) e organizações a filtrar.
 */
/** Formato paginado do Spring Data (`Page<T>`), ou array puro — `listEventos` aceita ambos. */
type PagedOrArray<T> = { content: T[] } | T[];

export const listEventos = async (params: ListEventosParams): Promise<Evento[]> => {
  const response = await apiClient.get<PagedOrArray<Evento>>('/eventos', {
    params: { size: 200, ...params },
    paramsSerializer: { indexes: null },
  });
  if (response.data && !Array.isArray(response.data) && Array.isArray(response.data.content)) {
    return response.data.content;
  }
  if (Array.isArray(response.data)) {
    return response.data;
  }
  return [];
};

/** Consulta eventos em formato genérico para relatórios e consolidações. */
export const listarEventosBrutos = async (
  params: Record<string, string | number>
): Promise<Record<string, unknown>[]> => {
  const response = await apiClient.get<PagedOrArray<Record<string, unknown>>>('/eventos', { params });
  const resData = response.data;
  if (resData && !Array.isArray(resData) && Array.isArray(resData.content)) {
    return resData.content;
  }
  return Array.isArray(resData) ? resData : [];
};

/** Cria um evento (ou abre solicitação de aprovação) preservando o status HTTP para feedback de 202. */
export const criarEvento = (requestData: Record<string, unknown>, idempotencyKey: string) =>
  apiClient.post<EventoMutacaoResponse>('/eventos', requestData, {
    headers: { 'Idempotency-Key': idempotencyKey },
  });

/** Atualiza parcialmente um evento existente (ou abre solicitação de aprovação). */
export const atualizarEvento = (id: string, updateData: Record<string, unknown>) =>
  apiClient.patch<EventoMutacaoResponse>(`/eventos/${id}`, updateData);

/** Solicita ou efetiva o cancelamento de um evento. */
export const cancelarEvento = (id: string, motivo: string) =>
  apiClient.post<EventoMutacaoResponse>(`/eventos/${id}/cancelar`, { motivo });

/** Salva a regra de recorrência associada a um evento. */
export const salvarRecorrencia = (eventoId: string, recurrence: unknown) =>
  apiClient.put(`/eventos/${eventoId}/recorrencia`, recurrence);

/** Executa verificação preventiva de conflitos de agenda antes da criação do evento. */
export const verificarConflitosEvento = async (
  requestData: Record<string, unknown>
): Promise<ReservaConflitoDetalhe[]> => {
  const response = await apiClient.post<ReservaConflitoDetalhe[]>('/eventos/verificar-conflitos', requestData);
  return response.data ?? [];
};

/**
 * Busca a regra de recorrência completa de um evento (frequência, dias, limites). O backend
 * devolve `204 No Content` (corpo vazio) quando o evento não pertence a nenhuma série — nesse
 * caso resolve para `null` em vez de deixar o `axios` estourar em cima de um corpo vazio.
 */
export const getRecorrencia = async (eventoId: string): Promise<RecurrenceRule | null> => {
  const response = await apiClient.get<RecurrenceRule | ''>(`/eventos/${eventoId}/recorrencia`);
  return response.data ? (response.data as RecurrenceRule) : null;
};
