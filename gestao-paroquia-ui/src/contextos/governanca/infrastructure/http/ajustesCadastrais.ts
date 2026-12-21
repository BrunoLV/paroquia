import apiClient from '@/shared/infrastructure/http/client';
export interface AjusteCadastral { id:string; fielId:string; status:string; email:string|null; celular:string|null; telefoneFixo:string|null; endereco:{logradouro?:string|null; cidade?:string|null; estado?:string|null}; criadaEmUtc:string; }
export const listarAjustesCadastrais = async ():Promise<AjusteCadastral[]> => (await apiClient.get<AjusteCadastral[]>('/ajustes-cadastrais')).data;
export const listarAjustesPendentesDoFiel = async (fielId:string):Promise<AjusteCadastral[]> => (await apiClient.get<AjusteCadastral[]>(`/fieis/${fielId}/ajustes-cadastrais`)).data;
export const decidirAjusteCadastral = async (id:string,aprovar:boolean,justificativa:string):Promise<void> => { await apiClient.post(`/ajustes-cadastrais/${id}/decidir`,{aprovar,justificativa}); };

export interface PreferenciasPrivacidadePayload {
  usoImagemAutorizado?: boolean;
  permitirDivulgacaoAniversario?: boolean;
}

export interface PreferenciasPrivacidadeAtuais {
  tipoTitular: 'FIEL' | 'CLERIGO';
  usoImagemAutorizado: boolean;
  permitirDivulgacaoAniversario: boolean;
}

const isNotFound = (err: unknown): boolean =>
  typeof err === 'object' && err !== null && 'response' in err
  && (err as { response?: { status?: number } }).response?.status === 404;

export const obterPreferenciasPrivacidade = async (): Promise<PreferenciasPrivacidadeAtuais | null> => {
  try {
    const fiel = (await apiClient.get<{
      consentimento?: { usoImagemAutorizado?: boolean; permitirDivulgacaoAniversario?: boolean };
      permitirDivulgacaoAniversario?: boolean;
    }>('/meu-perfil')).data;
    return {
      tipoTitular: 'FIEL',
      usoImagemAutorizado: Boolean(fiel.consentimento?.usoImagemAutorizado),
      permitirDivulgacaoAniversario: Boolean(
        fiel.consentimento?.permitirDivulgacaoAniversario ?? fiel.permitirDivulgacaoAniversario,
      ),
    };
  } catch (err) {
    if (!isNotFound(err)) throw err;
  }
  try {
    const clerigo = (await apiClient.get<{
      usoImagemAutorizado: boolean;
      permitirDivulgacaoAniversario: boolean;
    }>('/clerigos/meu-perfil/preferencias-privacidade')).data;
    return {
      tipoTitular: 'CLERIGO',
      usoImagemAutorizado: Boolean(clerigo.usoImagemAutorizado),
      permitirDivulgacaoAniversario: Boolean(clerigo.permitirDivulgacaoAniversario),
    };
  } catch (err) {
    if (isNotFound(err)) return null;
    throw err;
  }
};

export const exportarMeusDados = async (): Promise<Record<string, unknown>> => {
  try {
    const response = await apiClient.get<Record<string, unknown>>('/meu-perfil/portabilidade');
    return response.data;
  } catch (err) {
    if (!isNotFound(err)) throw err;
    const response = await apiClient.get<Record<string, unknown>>('/clerigos/meu-perfil/portabilidade');
    return response.data;
  }
};

export const atualizarPreferenciasPrivacidade = async (
  payload: PreferenciasPrivacidadePayload,
  tipoTitular?: 'FIEL' | 'CLERIGO',
): Promise<void> => {
  if (tipoTitular === 'CLERIGO') {
    await apiClient.patch('/clerigos/meu-perfil/preferencias-privacidade', payload);
    return;
  }
  try {
    await apiClient.patch('/meu-perfil/preferencias-privacidade', payload);
  } catch (err) {
    if (!isNotFound(err)) throw err;
    await apiClient.patch('/clerigos/meu-perfil/preferencias-privacidade', payload);
  }
};
