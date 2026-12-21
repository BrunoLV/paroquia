import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { NotificationProvider } from '@/shared/presentation/context/NotificationContext';
import { MeuDizimoView } from './MeuDizimoView';

const mutateAsync = vi.fn().mockResolvedValue(undefined);

vi.mock('@/contextos/dizimo/presentation/hooks/useDizimo', () => ({
  useMeuDizimo: () => ({
    isLoading: false,
    data: {
      cadastrado: true,
      dizimista: {
        id: 'd1',
        fielId: 'f1',
        codigoDizimista: 'DZ-001',
        nomeExibicao: 'Maria Titular',
        nomeParaIntencao: 'Família Silva',
        unidadeTerritorialId: 'u1',
        unidadeNome: 'Matriz',
        valorCompromisso: 100,
        status: 'ATIVO',
        dataAdesao: '2026-01-10',
        autorizarIntencaoAniversario: true,
        autorizarParticipacaoSorteio: false,
        permitirDivulgacaoAniversarioFiel: true,
        devolveuNaCompetencia: true,
        mesesConsecutivosSemDevolucao: 0,
        situacaoAssiduidade: 'ASSIDUO',
        visaoCompleta: true,
      },
      historico12Meses: {},
      devolucoes: [],
      resumoComunitario: {
        ano: 2026,
        totalArrecadado: 5000,
        totalDevolucoesConfirmadas: 50,
      },
    },
  }),
  useDizimoMutations: () => ({
    atualizarPreferenciasMeuDizimo: { mutateAsync, isPending: false },
  }),
}));

describe('MeuDizimoView - Preferências LGPD', () => {
  it('permite ao fiel titular atualizar opt-ins de aniversário e sorteio', async () => {
    render(
      <NotificationProvider>
        <MeuDizimoView />
      </NotificationProvider>,
    );

    const switchSorteio = screen.getByLabelText(/sorteios mensais/i);
    fireEvent.click(switchSorteio);
    fireEvent.click(screen.getByRole('button', { name: /salvar preferências/i }));

    await waitFor(() => {
      expect(mutateAsync).toHaveBeenCalledWith({
        autorizarIntencaoAniversario: true,
        autorizarParticipacaoSorteio: true,
        nomeParaIntencao: 'Família Silva',
      });
    });
  });
});
