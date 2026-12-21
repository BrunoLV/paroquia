import apiClient from '@/shared/infrastructure/http/client';
import type {
  AniversarianteDizimo,
  AssiduidadeResumo,
  AtualizarDizimistaPayload,
  CadastrarDizimistaPayload,
  CriterioElegibilidadeSorteio,
  DevolucaoDizimo,
  DizimistaDetalhe,
  DizimistaResumo,
  ExecutarSorteioPayload,
  MeioDevolucao,
  MeuDizimo,
  PreviaSorteio,
  RegistrarDevolucaoPayload,
  RelatorioGerencialDizimo,
  RelatorioSinteticoDizimo,
  SorteioDizimo,
  StatusDevolucao,
  StatusDizimista,
} from '@/contextos/dizimo/domain/dizimo';

const BASE = '/dizimo';

export const listarDizimistas = async (params?: {
  status?: StatusDizimista;
  unidadeId?: string;
  busca?: string;
}): Promise<DizimistaResumo[]> => (await apiClient.get<DizimistaResumo[]>(`${BASE}/dizimistas`, { params })).data;

export const detalharDizimista = async (id: string): Promise<DizimistaDetalhe> =>
  (await apiClient.get<DizimistaDetalhe>(`${BASE}/dizimistas/${id}`)).data;

export const cadastrarDizimista = async (payload: CadastrarDizimistaPayload): Promise<DizimistaResumo> =>
  (await apiClient.post<DizimistaResumo>(`${BASE}/dizimistas`, payload)).data;

export const atualizarDizimista = async (id: string, payload: AtualizarDizimistaPayload): Promise<DizimistaResumo> =>
  (await apiClient.put<DizimistaResumo>(`${BASE}/dizimistas/${id}`, payload)).data;

export const alterarStatusDizimista = async (
  id: string,
  status: StatusDizimista,
  motivo?: string,
): Promise<DizimistaResumo> => (await apiClient.patch<DizimistaResumo>(`${BASE}/dizimistas/${id}/status`, { status, motivo })).data;

export const listarDevolucoes = async (params?: {
  competencia?: string;
  unidadeId?: string;
  dizimistaId?: string;
  meioPagamento?: MeioDevolucao;
  status?: StatusDevolucao;
}): Promise<DevolucaoDizimo[]> => (await apiClient.get<DevolucaoDizimo[]>(`${BASE}/devolucoes`, { params })).data;

export const registrarDevolucao = async (payload: RegistrarDevolucaoPayload): Promise<DevolucaoDizimo> =>
  (await apiClient.post<DevolucaoDizimo>(`${BASE}/devolucoes`, payload)).data;

export const estornarDevolucao = async (id: string, motivo: string): Promise<DevolucaoDizimo> =>
  (await apiClient.post<DevolucaoDizimo>(`${BASE}/devolucoes/${id}/estornar`, { motivo })).data;

export const consultarAssiduidade = async (params: {
  competencia: string;
  unidadeId?: string;
  apenasSemDevolucao?: boolean;
  busca?: string;
}): Promise<AssiduidadeResumo> => (await apiClient.get<AssiduidadeResumo>(`${BASE}/assiduidade`, { params })).data;

export const listarAniversariantes = async (params: {
  mes: number;
  unidadeId?: string;
}): Promise<AniversarianteDizimo[]> => (await apiClient.get<AniversarianteDizimo[]>(`${BASE}/aniversariantes`, { params })).data;

export const preverElegiveisSorteio = async (params: {
  competencia: string;
  unidadeId?: string;
  criterio: CriterioElegibilidadeSorteio;
  excluirGanhadoresMeses: number;
}): Promise<PreviaSorteio> => (await apiClient.get<PreviaSorteio>(`${BASE}/sorteios/elegiveis`, { params })).data;

export const listarSorteios = async (unidadeId?: string): Promise<SorteioDizimo[]> =>
  (await apiClient.get<SorteioDizimo[]>(`${BASE}/sorteios`, { params: unidadeId ? { unidadeId } : undefined })).data;

export const executarSorteio = async (payload: ExecutarSorteioPayload): Promise<SorteioDizimo> =>
  (await apiClient.post<SorteioDizimo>(`${BASE}/sorteios`, payload)).data;

export const confirmarEntregaSorteio = async (
  id: string,
  payload: { dataEntrega?: string; observacao?: string },
): Promise<SorteioDizimo> => (await apiClient.patch<SorteioDizimo>(`${BASE}/sorteios/${id}/entrega`, payload)).data;

export const obterRelatorioSintetico = async (ano: number, unidadeId?: string): Promise<RelatorioSinteticoDizimo> =>
  (await apiClient.get<RelatorioSinteticoDizimo>(`${BASE}/relatorios/sintetico`, {
    params: unidadeId ? { ano, unidadeId } : { ano },
  })).data;

export const obterRelatorioGerencial = async (
  competencia: string,
  unidadeId?: string,
): Promise<RelatorioGerencialDizimo> =>
  (await apiClient.get<RelatorioGerencialDizimo>(`${BASE}/relatorios/gerencial`, {
    params: unidadeId ? { competencia, unidadeId } : { competencia },
  })).data;

export const obterMeuDizimo = async (): Promise<MeuDizimo> =>
  (await apiClient.get<MeuDizimo>(`${BASE}/meu-dizimo`)).data;

export interface PreferenciasMeuDizimoPayload {
  autorizarIntencaoAniversario: boolean;
  autorizarParticipacaoSorteio: boolean;
  nomeParaIntencao?: string;
}

export const atualizarPreferenciasMeuDizimo = async (
  payload: PreferenciasMeuDizimoPayload,
): Promise<void> => {
  await apiClient.patch(`${BASE}/meu-dizimo/preferencias`, payload);
};
