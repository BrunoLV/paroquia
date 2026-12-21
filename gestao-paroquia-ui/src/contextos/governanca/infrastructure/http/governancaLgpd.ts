import apiClient from '@/shared/infrastructure/http/client';

export type NivelRiscoRipd = 'BAIXO' | 'MEDIO' | 'ALTO';
export type StatusRipd = 'RASCUNHO' | 'EM_REVISAO' | 'APROVADO';

export interface RopaOperacao {
  id: string;
  codigo: string;
  processo: string;
  finalidade: string;
  baseLegal: string;
  categoriaDados: string;
  categoriaTitulares: string;
  compartilhamento: string;
  prazoGuarda: string;
  medidasSeguranca: string;
  ativo: boolean;
}

export type SalvarRopaPayload = Omit<RopaOperacao, 'id'>;

export interface RipdAvaliacao {
  id: string;
  codigo: string;
  titulo: string;
  processoRelacionado: string;
  dadosSensiveisEnvolvidos: string;
  envolveMenores: boolean;
  nivelRisco: NivelRiscoRipd;
  riscosIdentificados: string;
  medidasMitigacao: string;
  parecerDpo?: string | null;
  status: StatusRipd;
  revisadoEmUtc?: string | null;
}

export type SalvarRipdPayload = Omit<RipdAvaliacao, 'id' | 'revisadoEmUtc'>;

export const listarRopa = async (): Promise<RopaOperacao[]> =>
  (await apiClient.get<RopaOperacao[]>('/governanca/ropa')).data;

export const criarRopa = async (payload: SalvarRopaPayload): Promise<RopaOperacao> =>
  (await apiClient.post<RopaOperacao>('/governanca/ropa', payload)).data;

export const atualizarRopa = async (id: string, payload: SalvarRopaPayload): Promise<RopaOperacao> =>
  (await apiClient.put<RopaOperacao>(`/governanca/ropa/${id}`, payload)).data;

export const listarRipd = async (): Promise<RipdAvaliacao[]> =>
  (await apiClient.get<RipdAvaliacao[]>('/governanca/ripd')).data;

export const criarRipd = async (payload: SalvarRipdPayload): Promise<RipdAvaliacao> =>
  (await apiClient.post<RipdAvaliacao>('/governanca/ripd', payload)).data;

export const atualizarRipd = async (id: string, payload: SalvarRipdPayload): Promise<RipdAvaliacao> =>
  (await apiClient.put<RipdAvaliacao>(`/governanca/ripd/${id}`, payload)).data;
