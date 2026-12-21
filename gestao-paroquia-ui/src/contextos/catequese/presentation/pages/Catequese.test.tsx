import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import Catequese from './Catequese';
import { useAuth } from '@/contextos/iam/presentation/auth/AuthContext';
import { NotificationProvider } from '@/shared/presentation/context/NotificationContext';
import * as api from '@/contextos/catequese/infrastructure/http/catequese';
import * as orgApi from '@/contextos/organizacao/infrastructure/http/unidadesTerritoriais';
import * as orgsApi from '@/contextos/organizacao/infrastructure/http/organizacoes';
import * as localApi from '@/contextos/local/infrastructure/http/locais';
import * as fielApi from '@/contextos/fiel/infrastructure/http/fieis';

vi.mock('@/contextos/iam/presentation/auth/AuthContext', () => ({ useAuth: vi.fn() }));
vi.mock('@/contextos/catequese/infrastructure/http/catequese');
vi.mock('@/contextos/organizacao/infrastructure/http/unidadesTerritoriais');
vi.mock('@/contextos/organizacao/infrastructure/http/organizacoes');
vi.mock('@/contextos/local/infrastructure/http/locais');
vi.mock('@/contextos/fiel/infrastructure/http/fieis');
vi.mock('@/contextos/fiel/presentation/components/fieis/FielCadastroDialog', () => ({
  FielCadastroDialog: ({ open, fielId, onSaved }: { open: boolean; fielId: string | null; onSaved: (id: string) => void }) => open ? (
    <button type="button" onClick={() => onSaved(fielId ?? 'f-novo')}>{fielId ? `Salvar edição ${fielId}` : 'Salvar fiel stub'}</button>
  ) : null,
}));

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

  const acessoPleno = {
    nivel: 'PLENO' as const,
    podeGerenciarPlanos: true, podeHomologarPlano: true, podeGerenciarMinistros: true,
    podeGerenciarItinerarios: true, podeGerenciarTurmas: true, podeGerenciarInscricoes: true,
    podeDecidirAdmissaoTardia: true, podeGerenciarCelebracoes: true, podeGerarRascunhosSacramentos: true,
    podeVerRelatorioGerencial: true, turmasDoCatequista: [],
  };

  const abrirInscricao = async (role: string, fieis: unknown[] = []) => {
    vi.mocked(useAuth).mockReturnValue({
      user: { id: 'u3', username: 'x', name: 'X', roles: [role], organizations: [] },
      login: vi.fn(), logout: vi.fn(), isLoading: false,
    });
    vi.mocked(api.obterAcessoCatequese).mockResolvedValue(acessoPleno);
    vi.mocked(api.listarTurmasCatequese).mockResolvedValue([]);
    vi.mocked(orgApi.getUnidadesTerritoriais).mockResolvedValue([{ id: 'u1', nome: 'Matriz' }] as never);
    vi.mocked(fielApi.getFieis).mockResolvedValue(fieis as never);
    const user = userEvent.setup();
    renderCatequese();
    await user.click(await screen.findByRole('tab', { name: /Inscri/i }));
    await user.click(await screen.findByRole('button', { name: /Nova inscri/i }));
    return user;
  };

  it('seleciona na inscrição o fiel cadastrado no módulo fiel, sem a catequese gravar dados civis', async () => {
    const user = await abrirInscricao('ROLE_SECRETARIA_PAROQUIAL', [{ id: 'f-novo', fielId: 'f-novo', nome: 'Beatriz Menor' }]);

    await user.click(await screen.findByRole('button', { name: /Cadastrar novo fiel/i }));
    await user.click(await screen.findByRole('button', { name: 'Salvar fiel stub', hidden: true }));

    expect(await screen.findByDisplayValue('Beatriz Menor')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Salvar fiel stub', hidden: true })).not.toBeInTheDocument();
    expect(fielApi.createFiel).not.toHaveBeenCalled();
    expect(fielApi.updateFiel).not.toHaveBeenCalled();
  });

  it('pré-preenche a inscrição com o cadastro do fiel selecionado e mantém a seleção após editar o fiel', async () => {
    const lista = [{ id: 'f1', fielId: 'f1', nome: 'Maria' }];
    vi.mocked(fielApi.getFiel).mockResolvedValue({ id: 'f1', fielId: 'f1', nome: 'Maria', responsavelMenorNome: 'Carlos Pai', batizado: true } as never);
    const user = await abrirInscricao('ROLE_SECRETARIA_PAROQUIAL', lista);

    await user.click(await screen.findByRole('combobox', { name: /Fiel catequizando/i }));
    await user.click(await screen.findByRole('option', { name: 'Maria' }));
    expect(await screen.findByDisplayValue('Carlos Pai')).toBeInTheDocument();
    expect(screen.getByLabelText(/Já batizado/i)).toBeChecked();

    vi.mocked(fielApi.getFiel).mockResolvedValue({ id: 'f1', fielId: 'f1', nome: 'Maria', responsavelMenorNome: 'Carlos Corrigido', batizado: true } as never);
    await user.click(await screen.findByRole('button', { name: /Editar cadastro do fiel/i }));
    await user.click(await screen.findByRole('button', { name: 'Salvar edição f1', hidden: true }));

    await waitFor(() => expect(screen.queryByRole('button', { name: /Salvar edição/i, hidden: true })).not.toBeInTheDocument());
    expect(screen.getByDisplayValue('Maria')).toBeInTheDocument();
    expect(fielApi.updateFiel).not.toHaveBeenCalled();
  });

  it('oculta o cadastro de fiel e mostra orientação LGPD para perfil sem permissão civil', async () => {
    await abrirInscricao('ROLE_COORDENACAO_CATEQUESE');
    expect(await screen.findByText(/Solicite o cadastro civil/i)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Cadastrar novo fiel/i })).not.toBeInTheDocument();
  });
});
