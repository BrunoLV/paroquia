import { render, screen } from '@testing-library/react';
import { ThemeProvider } from '@mui/material/styles';
import { vi } from 'vitest';
import { QueryProvider } from '@/shared/presentation/context/QueryProvider';
import theme from '@/shared/presentation/theme/theme';
import { getObservacoes } from '@/contextos/calendario/infrastructure/http/observacoes';
import { listarReservas } from '@/contextos/reserva/infrastructure/http/reservas';
import type { Evento } from '@/shared/domain/types/types';
import DialogDetalhesEvento from './DialogDetalhesEvento';

vi.mock('@/contextos/calendario/infrastructure/http/observacoes', () => ({
  getObservacoes: vi.fn(),
  createObservacao: vi.fn(),
  updateObservacao: vi.fn(),
  deleteObservacao: vi.fn(),
}));

vi.mock('@/contextos/reserva/infrastructure/http/reservas', () => ({
  listarReservas: vi.fn(),
}));

vi.mock('@/contextos/iam/presentation/auth/AuthContext', () => ({
  useAuth: () => ({
    user: { id: 'usr-1', name: 'Padre Pedro', username: 'padre.pedro', roles: ['ADMIN'], organizations: [] },
    isLoading: false,
  }),
}));

vi.mock('@/shared/presentation/context/NotificationContext', () => ({
  useNotification: () => ({
    showError: vi.fn(),
    showSuccess: vi.fn(),
  }),
}));

describe('DialogDetalhesEvento', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('does not fetch observacoes or reservas for pending-creation events', () => {
    const pendingEvent: Evento = {
      id: 'pending-creation-60000000-0000-0000-0000-000000000030',
      titulo: 'Encontro Pendente',
      descricao: 'Aguardando aprovação',
      categoria: 'PASTORAL',
      organizacaoResponsavelId: 'org-1',
      projetoId: null,
      nomeProjeto: null,
      localId: null,
      inicio: '2026-12-21T19:00:00Z',
      fim: '2026-12-21T21:00:00Z',
      status: 'PENDENTE_CRIACAO',
      estadoConflito: null,
      motivoConflito: null,
      aprovacaoPendenteId: '60000000-0000-0000-0000-000000000030',
      solicitantePendenteId: 'usr-2',
      tipoSolicitacaoPendente: 'CRIACAO_EVENTO',
    };

    render(
      <QueryProvider>
        <ThemeProvider theme={theme}>
          <DialogDetalhesEvento
            open
            onClose={vi.fn()}
            event={pendingEvent}
            recorrencia={null}
            canEdit={false}
            onEdit={vi.fn()}
            onCancel={vi.fn()}
            getOrgName={() => 'Pastoral Teste'}
            getLocalName={() => 'Salão Paroquial'}
          />
        </ThemeProvider>
      </QueryProvider>
    );

    expect(
      screen.getByText('Observações e reservas de ativos ficam disponíveis após a aprovação e criação definitiva do evento.')
    ).toBeInTheDocument();
    expect(getObservacoes).not.toHaveBeenCalled();
    expect(listarReservas).not.toHaveBeenCalled();
  });
});
