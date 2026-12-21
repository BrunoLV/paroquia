import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import Dizimo from './Dizimo';
import { useAuth } from '@/contextos/iam/presentation/auth/AuthContext';
import { NotificationProvider } from '@/shared/presentation/context/NotificationContext';
import * as fieisHttp from '@/contextos/fiel/infrastructure/http/fieis';
import * as dizimoHttp from '@/contextos/dizimo/infrastructure/http/dizimo';
import * as unidadesHttp from '@/contextos/organizacao/infrastructure/http/unidadesTerritoriais';

vi.mock('@/contextos/iam/presentation/auth/AuthContext', () => ({
  useAuth: vi.fn(),
}));
vi.mock('@/contextos/dizimo/infrastructure/http/dizimo');
vi.mock('@/contextos/fiel/infrastructure/http/fieis');
vi.mock('@/contextos/fiel/presentation/components/fieis/FielCadastroDialog', () => ({
  FielCadastroDialog: ({ open, fielId, onSaved }: { open: boolean; fielId: string | null; onSaved: (id: string) => void }) =>
    open ? <button onClick={() => onSaved(fielId ?? 'f-novo')}>salvar-fiel-mock</button> : null,
}));
vi.mock('@/contextos/organizacao/infrastructure/http/unidadesTerritoriais');

const renderDizimo = () => {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={qc}>
      <NotificationProvider>
        <Dizimo />
      </NotificationProvider>
    </QueryClientProvider>,
  );
};

describe('Dizimo page', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(unidadesHttp.getUnidadesTerritoriais).mockResolvedValue([]);
    vi.mocked(dizimoHttp.consultarAssiduidade).mockResolvedValue({
      competencia: '2026-12',
      totalAtivos: 2,
      totalComDevolucao: 1,
      totalSemDevolucao: 1,
      totalAtencaoPastoral: 0,
      percentualCobertura: 50,
      totalValorConfirmado: 150,
      itens: [
        {
          id: 'dz1',
          fielId: 'f1',
          codigoDizimista: 'DZ-0001',
          nomeExibicao: 'Maria Oliveira',
          nomeParaIntencao: null,
          unidadeTerritorialId: 'u1',
          unidadeNome: 'Matriz',
          dataAniversarioMatrimonio: null,
          dataNascimento: null,
          emailContato: null,
          celularContato: null,
          diaPreferencial: 10,
          valorCompromisso: 150,
          meioPreferencial: 'PIX',
          status: 'ATIVO',
          dataAdesao: '2026-01-01',
          autorizarIntencaoAniversario: true,
          autorizarParticipacaoSorteio: true,
          permitirDivulgacaoAniversarioFiel: true,
          motivoStatus: null,
          devolveuNaCompetencia: false,
          mesesConsecutivosSemDevolucao: 1,
          situacaoAssiduidade: 'IRREGULAR',
          incluiValoresFinanceiros: true,
        },
      ],
    });
  });

  it('bloqueia ADMIN técnico com mensagem de acesso negado', () => {
    vi.mocked(useAuth).mockReturnValue({
      user: { id: '1', username: 'admin', name: 'Admin', roles: ['ADMIN'], organizations: [] },
      isLoading: false,
      login: vi.fn(),
      logout: vi.fn(),
    });
    renderDizimo();
    expect(screen.getByText(/acesso negado ao módulo dízimo/i)).toBeInTheDocument();
  });

  it('exibe painel de assiduidade e indicador Sem devolução no mês para o Pároco', async () => {
    vi.mocked(useAuth).mockReturnValue({
      user: { id: '2', username: 'padre', name: 'Pe. Pedro', roles: ['PAROCO'], organizations: [] },
      isLoading: false,
      login: vi.fn(),
      logout: vi.fn(),
    });
    renderDizimo();
    expect(await screen.findByText('Maria Oliveira')).toBeInTheDocument();
    expect(screen.getAllByText(/sem devolução no mês/i).length).toBeGreaterThan(0);
  });

  it('exibe visão privada Meu Dízimo para usuário fiel comum', async () => {
    vi.mocked(useAuth).mockReturnValue({
      user: { id: '3', username: 'fiel', name: 'João', roles: ['FIEL'], organizations: [] },
      isLoading: false,
      login: vi.fn(),
      logout: vi.fn(),
    });
    vi.mocked(dizimoHttp.obterMeuDizimo).mockResolvedValue({
      cadastrado: false,
      dizimista: null,
      historico12Meses: {},
      devolucoes: [],
      resumoComunitario: {
        ano: 2026,
        unidadeTerritorialId: null,
        unidadeNome: 'Toda a Paróquia',
        totalArrecadado: 0,
        totalEstornado: 0,
        totalDevolucoesConfirmadas: 0,
        contribuintesUnicosNoAno: 0,
        ticketMedio: 0,
        evolucaoMensal: [],
        porTipoDevolucao: [],
        porMeioPagamento: [],
        porComunidade: [],
      },
    });
    renderDizimo();
    expect(await screen.findByText(/meu dízimo/i)).toBeInTheDocument();
    expect(await screen.findByText(/ainda não possui cadastro como dizimista/i)).toBeInTheDocument();
  });

  it('cadastra o fiel pelo módulo fiel e o seleciona na adesão do dizimista', async () => {
    const user = userEvent.setup();
    vi.mocked(useAuth).mockReturnValue({
      user: { id: '2', username: 'padre', name: 'Pe. Pedro', roles: ['PAROCO'], organizations: [] },
      isLoading: false,
      login: vi.fn(),
      logout: vi.fn(),
    });
    vi.mocked(fieisHttp.getFieis).mockResolvedValue([{ fielId: 'f-novo', nome: 'Nova Pessoa' }] as never);
    renderDizimo();
    await user.click(await screen.findByRole('tab', { name: /dizimistas/i }));
    await user.click(await screen.findByRole('button', { name: /^novo/i }));
    await user.click(await screen.findByRole('button', { name: /cadastrar novo fiel/i }));
    await user.click(await screen.findByRole('button', { name: 'salvar-fiel-mock', hidden: true }));
    expect(await screen.findByDisplayValue('Nova Pessoa')).toBeInTheDocument();
  });

  it('mantém o fiel selecionado na adesão após escolher no autocomplete', async () => {
    const user = userEvent.setup();
    vi.mocked(useAuth).mockReturnValue({
      user: { id: '2', username: 'padre', name: 'Pe. Pedro', roles: ['PAROCO'], organizations: [] },
      isLoading: false,
      login: vi.fn(),
      logout: vi.fn(),
    });
    vi.mocked(unidadesHttp.getUnidadesTerritoriais).mockResolvedValue([{ id: 'u1', nome: 'Matriz' }] as never);
    vi.mocked(fieisHttp.getFieis).mockResolvedValue([{ fielId: 'f1', nome: 'Ana Souza' }, { fielId: 'f2', nome: 'Bia Lima' }] as never);
    renderDizimo();
    await user.click(await screen.findByRole('tab', { name: /dizimistas/i }));
    await user.click(await screen.findByRole('button', { name: /^novo/i }));
    const campo = await screen.findByRole('combobox', { name: /fiel/i });
    await user.click(campo);
    await user.click(await screen.findByRole('option', { name: 'Bia Lima' }));
    await new Promise((r) => setTimeout(r, 300));
    expect(screen.getByRole('combobox', { name: /fiel/i })).toHaveValue('Bia Lima');
  });
});
