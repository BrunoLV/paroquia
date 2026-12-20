import apiClient from '@/shared/infrastructure/http/client';

export interface AlterarMinhaSenhaRequest {
  senhaAtual: string;
  novaSenha: string;
}

export interface SolicitarResetSenhaRequest {
  username: string;
}

export interface AuthOrganizationResponse {
  id: string;
  nome: string;
  tipo: string;
  contato: string | null;
  ativo: boolean;
}

export interface AuthMeResponse {
  id?: string;
  usuarioId?: string;
  username?: string;
  name?: string;
  roles?: string[];
  organizations?: AuthOrganizationResponse[];
}

export interface LoginResponse extends AuthMeResponse {
  user?: AuthMeResponse;
}

/** Obtém os dados da sessão autenticada atual via cookie HttpOnly. */
export const obterMeuPerfil = async (): Promise<AuthMeResponse | undefined> =>
  (await apiClient.get<AuthMeResponse>('/autenticacao/meu-perfil')).data;

/** Autentica o usuário no servidor estabelecendo o cookie de sessão. */
export const realizarLogin = async (username: string, password: string): Promise<LoginResponse> =>
  (await apiClient.post<LoginResponse>('/autenticacao/login', { username, password })).data;

/** Encerra a sessão autenticada no servidor. */
export const realizarLogout = async (): Promise<void> => {
  await apiClient.post('/autenticacao/logout');
};

/**
 * Altera a senha do usuário autenticado no sistema.
 */
export const alterarMinhaSenha = async (data: AlterarMinhaSenhaRequest): Promise<void> => {
  await apiClient.post('/autenticacao/alterar-senha', data);
};

/**
 * Solicita publicamente a redefinição de acesso na tela de login.
 */
export const solicitarResetSenha = async (username: string): Promise<void> => {
  await apiClient.post('/autenticacao/solicitar-reset-senha', { username });
};
