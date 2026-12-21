import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import Catequese from './Catequese';
import { useAuth } from '@/contextos/iam/presentation/auth/AuthContext';
import { NotificationProvider } from '@/shared/presentation/context/NotificationContext';
import * as api from '@/contextos/catequese/infrastructure/http/catequese';
import * as orgApi from '@/contextos/organizacao/infrastructure/http/unidadesTerritoriais';
import * as orgsApi from '@/contextos/organizacao/infrastructure/http/organizacoes';
import * as localApi from '@/contextos/local/infrastructure/http/locais';

vi.mock('@/contextos/iam/presentation/auth/AuthContext', () => ({ useAuth: vi.fn() }));
vi.mock('@/contextos/catequese/infrastructure/http/catequese');
vi.mock('@/contextos/organizacao/infrastructure/http/unidadesTerritoriais');
vi.mock('@/contextos/organizacao/infrastructure/http/organizacoes');
vi.mock('@/contextos/local/infrastructure/http/locais');

const renderCatequese = () => {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={qc}>
      <NotificationProvider>
        <Catequese />
      </NotificationProvider>
    </QueryClientProvider>,
  );
};

describe('Catequese page', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(orgApi.getUnidadesTerritoriais).mockResolvedValue([]);
    vi.mocked(orgsApi.getOrganizacoes).mockResolvedValue([]);
    vi.mocked(localApi.getLocais).mockResolvedValue([]);
    vi.mocked(api.listarPlanosCatequese).mockResolvedValue([]);
    vi.mocked(api.listarItinerariosCatequese).mockResolvedValue([]);
    vi.mocked(api.listarMinistrosCatequistas).mockResolvedValue([]);
    vi.mocked(api.listarInscricoesCatequese).mockResolvedValue([]);
    vi.mocked(api.listarCelebracoesCatequese).mockResolvedValue([]);
  });

  it('bloqueia ADMIN técnico exibindo mensagem de acesso negado', () => {
    vi.mocked(useAuth).mockReturnValue({
      user: { id: 'u1', username: 'admin', name: 'Admin', roles: ['ROLE_GLOBAL_ADMIN'], organizations: [] },
      login: vi.fn(),
      logout: vi.fn(),
      isLoading: false,
    });

    renderCatequese();
    expect(screen.getByText(/Acesso negado ao módulo Catequese/i)).toBeInTheDocument();
  });

  it('exibe indicador Sem itinerário vinculado para turma aberta sem itinerário', async () => {
    vi.mocked(useAuth).mockReturnValue({
      user: { id: 'u2', username: 'paroco', name: 'Pároco', roles: ['ROLE_CLERO_PAROCO'], organizations: [] },
      login: vi.fn(),
      logout: vi.fn(),
      isLoading: false,
    });
    vi.mocked(api.obterAcessoCatequese).mockResolvedValue({
      nivel: 'PLENO',
      podeGerenciarPlanos: true,
      podeHomologarPlano: true,
      podeGerenciarMinistros: true,
      podeGerenciarItinerarios: true,
      podeGerenciarTurmas: true,
      podeGerenciarInscricoes: true,
      podeDecidirAdmissaoTardia: true,
      podeGerenciarCelebracoes: true,
      podeGerarRascunhosSacramentos: true,
      podeVerRelatorioGerencial: true,
      turmasDoCatequista: [],
    });
    vi.mocked(api.listarTurmasCatequese).mockResolvedValue([
      {
        id: 't1',
        planoCatequeseId: 'p1',
        itinerarioId: null,
        itinerarioNome: null,
        etapaItinerarioId: null,
        semItinerarioVinculado: true,
        unidadeTerritorialId: 'u1',
        unidadeTerritorialNome: 'Matriz',
        organizacaoId: 'o1',
        localId: null,
        codigo: 'CAT-ADU-2026-B',
        nome: 'Catequese de Adultos Noite',
        modalidade: 'ADULTOS_IVC',
        modeloItinerario: 'PLANEJAMENTO_PROPRIO',
        diaSemana: 'QUARTA',
        horarioInicio: '19:30',
        horarioFim: '21:00',
        dataInicio: '2026-04-01',
        dataFimPrevista: null,
        capacidadeVagas: 20,
        totalInscritosAtivos: 5,
        status: 'INSCRICOES_ABERTAS',
        catequistas: [],
      },
    ]);

    renderCatequese();
    expect(await screen.findByText('Catequese de Adultos Noite', {}, { timeout: 5000 })).toBeInTheDocument();
    expect(screen.getAllByText('Sem itinerário vinculado').length).toBeGreaterThanOrEqual(2);
    expect(screen.getByText('Planejamento Próprio')).toBeInTheDocument();
  });
});
