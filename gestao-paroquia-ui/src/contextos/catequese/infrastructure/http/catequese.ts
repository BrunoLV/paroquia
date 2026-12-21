import apiClient from '@/shared/infrastructure/http/client';
import type {
  AgendarCelebracaoPayload,
  AgendarEncontroPayload,
  CelebracaoCatequese,
  ContextoAcessoCatequese,
  CriarInscricaoPayload,
  DiarioBordo,
  EncontroTurma,
  InscricaoCatequese,
  ItinerarioCatequetico,
  MinhaCatequese,
  MinistroCatequista,
  PlanoCatequese,
  RegistrarDiarioPayload,
  RelatorioGerencialCatequese,
  RelatorioSinteticoCatequese,
  ResultadoAlocacaoCatequista,
  ResultadoGeracaoRascunhos,
  SalvarItinerarioPayload,
  SalvarMinistroPayload,
  SalvarPlanoPayload,
  SalvarTurmaPayload,
  StatusCelebracaoCatequese,
  StatusInscricaoCatequese,
  TurmaCatequese,
} from '@/contextos/catequese/domain/catequese';

const BASE = '/catequese';

export const obterAcessoCatequese = async (): Promise<ContextoAcessoCatequese> =>
  (await apiClient.get<ContextoAcessoCatequese>(`${BASE}/acesso`)).data;

export const listarPlanosCatequese = async (): Promise<PlanoCatequese[]> =>
  (await apiClient.get<PlanoCatequese[]>(`${BASE}/planos`)).data;

export const criarPlanoCatequese = async (payload: SalvarPlanoPayload): Promise<PlanoCatequese> =>
  (await apiClient.post<PlanoCatequese>(`${BASE}/planos`, payload)).data;

export const atualizarPlanoCatequese = async (id: string, payload: SalvarPlanoPayload): Promise<PlanoCatequese> =>
  (await apiClient.put<PlanoCatequese>(`${BASE}/planos/${id}`, payload)).data;

export const homologarPlanoCatequese = async (id: string): Promise<PlanoCatequese> =>
  (await apiClient.post<PlanoCatequese>(`${BASE}/planos/${id}/homologar`)).data;

export const encerrarPlanoCatequese = async (id: string): Promise<PlanoCatequese> =>
  (await apiClient.post<PlanoCatequese>(`${BASE}/planos/${id}/encerrar`)).data;

export const listarItinerariosCatequese = async (): Promise<ItinerarioCatequetico[]> =>
  (await apiClient.get<ItinerarioCatequetico[]>(`${BASE}/itinerarios`)).data;

export const criarItinerarioCatequese = async (payload: SalvarItinerarioPayload): Promise<ItinerarioCatequetico> =>
  (await apiClient.post<ItinerarioCatequetico>(`${BASE}/itinerarios`, payload)).data;

export const atualizarItinerarioCatequese = async (id: string, payload: SalvarItinerarioPayload): Promise<ItinerarioCatequetico> =>
  (await apiClient.put<ItinerarioCatequetico>(`${BASE}/itinerarios/${id}`, payload)).data;

export const listarMinistrosCatequistas = async (): Promise<MinistroCatequista[]> =>
  (await apiClient.get<MinistroCatequista[]>(`${BASE}/ministros`)).data;

export const criarMinistroCatequista = async (payload: SalvarMinistroPayload): Promise<MinistroCatequista> =>
  (await apiClient.post<MinistroCatequista>(`${BASE}/ministros`, payload)).data;

export const atualizarMinistroCatequista = async (id: string, payload: SalvarMinistroPayload): Promise<MinistroCatequista> =>
  (await apiClient.put<MinistroCatequista>(`${BASE}/ministros/${id}`, payload)).data;

export const listarTurmasCatequese = async (): Promise<TurmaCatequese[]> =>
  (await apiClient.get<TurmaCatequese[]>(`${BASE}/turmas`)).data;

export const criarTurmaCatequese = async (payload: SalvarTurmaPayload): Promise<TurmaCatequese> =>
  (await apiClient.post<TurmaCatequese>(`${BASE}/turmas`, payload)).data;

export const atualizarTurmaCatequese = async (id: string, payload: SalvarTurmaPayload): Promise<TurmaCatequese> =>
  (await apiClient.put<TurmaCatequese>(`${BASE}/turmas/${id}`, payload)).data;

export const alocarCatequistaNaTurma = async (
  turmaId: string,
  payload: { fielId: string; papelNaTurma: string },
): Promise<ResultadoAlocacaoCatequista> =>
  (await apiClient.post<ResultadoAlocacaoCatequista>(`${BASE}/turmas/${turmaId}/catequistas`, payload)).data;

export const removerCatequistaDaTurma = async (turmaId: string, fielId: string): Promise<TurmaCatequese> =>
  (await apiClient.delete<TurmaCatequese>(`${BASE}/turmas/${turmaId}/catequistas/${fielId}`)).data;

export const listarAgendaTurma = async (turmaId: string): Promise<EncontroTurma[]> =>
  (await apiClient.get<EncontroTurma[]>(`${BASE}/turmas/${turmaId}/agenda`)).data;

export const agendarEncontroTurma = async (turmaId: string, payload: AgendarEncontroPayload): Promise<EncontroTurma[]> =>
  (await apiClient.post<EncontroTurma[]>(`${BASE}/turmas/${turmaId}/agenda`, payload)).data;

export const cancelarEncontroTurma = async (encontroId: string, motivo?: string): Promise<EncontroTurma> =>
  (await apiClient.post<EncontroTurma>(`${BASE}/encontros/${encontroId}/cancelar`, null, {
    params: motivo ? { motivo } : undefined,
  })).data;

export const listarDiarioBordo = async (turmaId: string): Promise<DiarioBordo[]> =>
  (await apiClient.get<DiarioBordo[]>(`${BASE}/turmas/${turmaId}/diario-bordo`)).data;

export const registrarDiarioBordo = async (turmaId: string, payload: RegistrarDiarioPayload): Promise<DiarioBordo> =>
  (await apiClient.post<DiarioBordo>(`${BASE}/turmas/${turmaId}/diario-bordo`, payload)).data;

export const listarInscricoesCatequese = async (turmaId?: string): Promise<InscricaoCatequese[]> =>
  (await apiClient.get<InscricaoCatequese[]>(`${BASE}/inscricoes`, {
    params: turmaId ? { turmaId } : undefined,
  })).data;

export const criarInscricaoCatequese = async (payload: CriarInscricaoPayload): Promise<InscricaoCatequese> =>
  (await apiClient.post<InscricaoCatequese>(`${BASE}/inscricoes`, payload)).data;

export const decidirAdmissaoTardia = async (
  inscricaoId: string,
  payload: { acolher: boolean; parecerDiscernimento: string },
): Promise<InscricaoCatequese> =>
  (await apiClient.post<InscricaoCatequese>(`${BASE}/inscricoes/${inscricaoId}/discernimento-admissao-tardia`, payload)).data;

export const atualizarStatusInscricao = async (
  inscricaoId: string,
  status: StatusInscricaoCatequese,
): Promise<InscricaoCatequese> =>
  (await apiClient.patch<InscricaoCatequese>(`${BASE}/inscricoes/${inscricaoId}/status`, null, { params: { status } })).data;

export const transferirInscricaoTurma = async (inscricaoId: string, turmaId: string): Promise<InscricaoCatequese> =>
  (await apiClient.post<InscricaoCatequese>(`${BASE}/inscricoes/${inscricaoId}/transferir-turma`, null, { params: { turmaId } })).data;

export const obterMinhaCatequese = async (): Promise<MinhaCatequese> =>
  (await apiClient.get<MinhaCatequese>(`${BASE}/minha-catequese`)).data;

export const listarCelebracoesCatequese = async (turmaId?: string): Promise<CelebracaoCatequese[]> =>
  (await apiClient.get<CelebracaoCatequese[]>(`${BASE}/celebracoes`, {
    params: turmaId ? { turmaId } : undefined,
  })).data;

export const agendarCelebracaoCatequese = async (payload: AgendarCelebracaoPayload): Promise<CelebracaoCatequese> =>
  (await apiClient.post<CelebracaoCatequese>(`${BASE}/celebracoes`, payload)).data;

export const atualizarStatusCelebracao = async (
  id: string,
  status: StatusCelebracaoCatequese,
): Promise<CelebracaoCatequese> =>
  (await apiClient.patch<CelebracaoCatequese>(`${BASE}/celebracoes/${id}/status`, null, { params: { status } })).data;

export const gerarRascunhosSacramentos = async (id: string): Promise<ResultadoGeracaoRascunhos> =>
  (await apiClient.post<ResultadoGeracaoRascunhos>(`${BASE}/celebracoes/${id}/gerar-rascunhos-sacramentos`)).data;

export const obterRelatorioSinteticoCatequese = async (
  ano: number,
  unidadeTerritorialId?: string,
): Promise<RelatorioSinteticoCatequese> =>
  (await apiClient.get<RelatorioSinteticoCatequese>(`${BASE}/relatorios/sintetico`, {
    params: unidadeTerritorialId ? { ano, unidadeTerritorialId } : { ano },
  })).data;

export const obterRelatorioGerencialCatequese = async (
  ano: number,
  unidadeTerritorialId?: string,
): Promise<RelatorioGerencialCatequese> =>
  (await apiClient.get<RelatorioGerencialCatequese>(`${BASE}/relatorios/gerencial`, {
    params: unidadeTerritorialId ? { ano, unidadeTerritorialId } : { ano },
  })).data;
