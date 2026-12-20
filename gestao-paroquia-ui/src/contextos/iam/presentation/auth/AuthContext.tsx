import {createContext, ReactNode, useContext, useEffect, useState} from 'react';
import {
  AuthOrganizationResponse,
  obterMeuPerfil,
  realizarLogin,
  realizarLogout,
} from '@/contextos/iam/infrastructure/http/auth';
import logger from '@/shared/infrastructure/logging/logger';

type Organization = AuthOrganizationResponse;

interface User {
  id: string;
  username: string;
  name: string;
  roles: string[];
  organizations: Organization[];
}

interface AuthContextType {
  user: User | null;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
  isLoading: boolean;
}

/**
 * Contexto de sessão/autenticação da aplicação. A fonte da verdade da sessão é o backend
 * (cookie de sessão via adapter HTTP de `iam`, `withCredentials: true`). O `user` vive só em memória:
 * dados pessoais não são persistidos em localStorage (LGPD); `isLoading` cobre o intervalo
 * até a verificação assíncrona (`/autenticacao/meu-perfil`) confirmar ou invalidar a sessão.
 */
const AuthContext = createContext<AuthContextType | undefined>(undefined);

/**
 * Provedor de autenticação: mantém o usuário autenticado (`user`) e o estado de carregamento
 * inicial (`isLoading`) para toda a árvore de componentes.
 *
 * Ciclo de vida da sessão:
 * - Ao montar, dispara `GET /auth/me` para validar se existe uma sessão de servidor ainda
 *   válida (o cookie de sessão é enviado automaticamente pelo Axios). Se válida, popula
 *   `user` apenas em memória (React state): nenhum dado do usuário é persistido no navegador.
 *   Se a chamada falhar (401/expirada/inexistente), mantém `user`
 *   como `null` — não há refresh de token automático aqui; expirar a sessão simplesmente
 *   desloga o usuário na próxima verificação.
 * - `login` chama `POST /auth/login`; o backend estabelece a sessão via cookie e a resposta
 *   traz os dados do usuário (em `response.data.user` ou diretamente em `response.data`,
 *   dependendo do formato retornado), que são gravados somente em `user` (memória).
 * - `logout` chama `POST /auth/logout` para encerrar a sessão no servidor; independente do
 *   resultado da chamada, sempre zera `user` no `finally`,
 *   garantindo que a UI nunca fique presa em estado "autenticado" caso a chamada falhe.
 */
export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const verifySession = async () => {
      try {
        const data = await obterMeuPerfil();
        if (data) {
          const currentUser: User = {
            id: data.id || data.usuarioId || '',
            username: data.username || '',
            name: data.name || data.username || '',
            roles: data.roles || [],
            organizations: data.organizations || []
          };
          setUser(currentUser);
        }
      } catch {
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    };

    // Purga o cache `user` gravado por versões anteriores (PII em localStorage nunca lida pela aplicação).
    localStorage.removeItem('user');
    verifySession();
  }, []);

  const login = async (username: string, password: string) => {
    const responseData = await realizarLogin(username, password);
    let newUser: User;

    if (responseData && responseData.user) {
      const u = responseData.user;
      newUser = {
        id: u.id || u.usuarioId || '',
        username: u.username || '',
        name: u.name || u.username || '',
        roles: u.roles || [],
        organizations: u.organizations || []
      };
    } else {
      newUser = {
        id: responseData.usuarioId || responseData.id || '',
        username: responseData.username || '',
        name: responseData.name || responseData.username || '',
        roles: responseData.roles || [],
        organizations: responseData.organizations || []
      };
    }

    setUser(newUser);
  };

  const logout = async () => {
    try {
      await realizarLogout();
    } catch (err) {
      logger.debug('Logout remoto falhou; limpando sessão local.', {
        componente: 'AuthContext',
        detalhes: err instanceof Error ? err.message : String(err),
      });
    } finally {
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
};

/**
 * Hook de acesso ao contexto de autenticação (`user`, `login`, `logout`, `isLoading`).
 * Lança erro em tempo de execução se usado fora de um `AuthProvider`, para detectar cedo
 * um componente montado fora da árvore protegida em vez de falhar silenciosamente com
 * `user` indefinido.
 */
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
