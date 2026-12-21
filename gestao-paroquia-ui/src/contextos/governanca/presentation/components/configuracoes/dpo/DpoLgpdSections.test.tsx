import { render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { NotificationProvider } from '@/shared/presentation/context/NotificationContext';
import { DpoRopaSection } from './DpoRopaSection';
import { DpoRipdSection } from './DpoRipdSection';

vi.mock('@/contextos/governanca/infrastructure/http/governancaLgpd', () => ({
  listarRopa: vi.fn().mockResolvedValue([
    {
      id: '1',
      codigo: 'ROPA-DIZIMO',
      processo: 'Pastoral do Dízimo',
      finalidade: 'Contribuições voluntárias',
      baseLegal: 'Art. 11, I LGPD',
      categoriaDados: 'Valores e opt-ins',
      categoriaTitulares: 'Fiéis dizimistas',
      compartilhamento: 'Não compartilhado',
      prazoGuarda: '5 anos',
      medidasSeguranca: 'AES-256-GCM',
      ativo: true,
    },
  ]),
  criarRopa: vi.fn(),
  atualizarRopa: vi.fn(),
  listarRipd: vi.fn().mockResolvedValue([
    {
      id: '2',
      codigo: 'RIPD-DIZIMO-SENSIVEL',
      titulo: 'RIPD — Pastoral do Dízimo',
      processoRelacionado: 'Pastoral do Dízimo',
      dadosSensiveisEnvolvidos: 'Religioso e financeiro',
      envolveMenores: false,
      nivelRisco: 'ALTO',
      riscosIdentificados: 'Constrangimento',
      medidasMitigacao: 'Agregação anônima',
      parecerDpo: 'Controlado',
      status: 'EM_REVISAO',
    },
  ]),
  criarRipd: vi.fn(),
  atualizarRipd: vi.fn(),
}));

describe('DpoRopaSection e DpoRipdSection', () => {
  it('renderiza operações ROPA persistidas', async () => {
    render(
      <NotificationProvider>
        <DpoRopaSection />
      </NotificationProvider>,
    );

    await waitFor(() => {
      expect(screen.getByText('Pastoral do Dízimo')).toBeInTheDocument();
    });
    expect(screen.getByText('Art. 11, I LGPD')).toBeInTheDocument();
  });

  it('renderiza avaliações RIPD com nível de risco e status', async () => {
    render(
      <NotificationProvider>
        <DpoRipdSection />
      </NotificationProvider>,
    );

    await waitFor(() => {
      expect(screen.getByText('RIPD — Pastoral do Dízimo')).toBeInTheDocument();
    });
    expect(screen.getByText('ALTO')).toBeInTheDocument();
    expect(screen.getByText('EM_REVISAO')).toBeInTheDocument();
  });
});
