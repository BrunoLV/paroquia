import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NotificationProvider } from '@/shared/presentation/context/NotificationContext';
import * as api from '@/contextos/fiel/infrastructure/http/fieis';
import * as orgApi from '@/contextos/organizacao/infrastructure/http/unidadesTerritoriais';
import { FielCadastroDialog } from './FielCadastroDialog';

vi.mock('@/contextos/fiel/infrastructure/http/fieis');
vi.mock('@/contextos/organizacao/infrastructure/http/unidadesTerritoriais');
vi.mock('./FielFormModal', () => ({
  FielFormModal: ({ fiel, onSave }: { fiel?: { nome?: string } | null; onSave: (p: unknown) => void }) => (
    <button type="button" onClick={() => onSave({ nome: 'Payload' })}>{fiel ? `Salvar ${fiel.nome}` : 'Salvar novo'}</button>
  ),
}));

const renderDialog = (fielId: string | null, onSaved = vi.fn()) => {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const invalidate = vi.spyOn(qc, 'invalidateQueries');
  render(
    <QueryClientProvider client={qc}>
      <NotificationProvider><FielCadastroDialog open fielId={fielId} onClose={vi.fn()} onSaved={onSaved} /></NotificationProvider>
    </QueryClientProvider>,
  );
  return { onSaved, invalidate };
};

describe('FielCadastroDialog', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(orgApi.getUnidadesTerritoriais).mockResolvedValue([]);
  });

  it('cria o fiel e devolve apenas o id ao chamador', async () => {
    vi.mocked(api.createFiel).mockResolvedValue({ id: 'x', fielId: 'f9', nome: 'Novo' } as never);
    const { onSaved, invalidate } = renderDialog(null);
    await userEvent.click(screen.getByRole('button', { name: 'Salvar novo' }));
    await waitFor(() => expect(onSaved).toHaveBeenCalledWith('f9'));
    expect(api.createFiel).toHaveBeenCalledWith({ nome: 'Payload' });
    expect(api.updateFiel).not.toHaveBeenCalled();
    expect(invalidate).toHaveBeenCalledWith({ queryKey: ['fieis'] });
  });

  it('edita o fiel existente carregando o detalhe antes de abrir', async () => {
    vi.mocked(api.getFiel).mockResolvedValue({ id: 'f1', fielId: 'f1', nome: 'Maria' } as never);
    vi.mocked(api.updateFiel).mockResolvedValue({ id: 'f1', nome: 'Maria' } as never);
    const { onSaved } = renderDialog('f1');
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    await userEvent.click(await screen.findByRole('button', { name: 'Salvar Maria' }));
    await waitFor(() => expect(onSaved).toHaveBeenCalledWith('f1'));
    expect(api.updateFiel).toHaveBeenCalledWith('f1', { nome: 'Payload' });
    expect(api.createFiel).not.toHaveBeenCalled();
  });

  it('não notifica o chamador quando o salvamento falha', async () => {
    vi.mocked(api.createFiel).mockRejectedValue(new Error('CPF duplicado'));
    const { onSaved } = renderDialog(null);
    await userEvent.click(screen.getByRole('button', { name: 'Salvar novo' }));
    await waitFor(() => expect(api.createFiel).toHaveBeenCalled());
    expect(onSaved).not.toHaveBeenCalled();
  });
});
