import apiClient from '@/shared/infrastructure/http/client';
import { CreateFielPayload, Fiel, SacramentoDeclarado, UpdateFielPayload } from '@/shared/domain/types/types';


/**
 * Busca a lista de Fiéis cadastrados na paróquia.
 */
export const getFieis = async (): Promise<Fiel[]> => {
  const response = await apiClient.get<Fiel[]>('/fieis');
  return response.data;
};

/**
 * Busca os detalhes de um Fiel específico pelo ID.
 */
export const getFiel = async (id: string): Promise<Fiel> => {
  const response = await apiClient.get<Fiel>(`/fieis/${id}`);
  return response.data;
};

/**
 * Cadastra um novo Fiel (pessoa física) no sistema.
 */
export const createFiel = async (payload: CreateFielPayload): Promise<Fiel> => {
  const response = await apiClient.post<Fiel>('/fieis', payload);
  return response.data;
};

/**
 * Atualiza os dados de um Fiel existente.
 */
export const updateFiel = async (id: string, payload: UpdateFielPayload): Promise<Fiel> => {
  const response = await apiClient.put<Fiel>(`/fieis/${id}`, payload);
  return response.data;
};

/** Altera o ciclo de vida do cadastro. A API também suspende/restaura a conta vinculada. */
export const alterarStatusFiel = async (id: string, ativo: boolean): Promise<void> => {
  await apiClient.patch(`/fieis/${id}/status`, { ativo });
};

/**
 * Sacramentos declarados na catequese e ainda não comprovados, por fiel (pendência de informação).
 */
export const getPendenciasSacramentais = async (): Promise<Record<string, SacramentoDeclarado[]>> => {
  const response = await apiClient.get<Record<string, SacramentoDeclarado[]>>('/fieis/pendencias-sacramentais');
  return response.data;
};

/**
 * Confirma manualmente a Primeira Eucaristia, que não gera assento sacramental.
 */
export const confirmarPrimeiraEucaristia = async (fielId: string): Promise<void> => {
  await apiClient.post(`/fieis/${fielId}/pendencias-sacramentais/primeira-eucaristia/confirmacao`);
};
