import {render, screen} from '@testing-library/react';
import {vi} from 'vitest';
import AppErrorBoundary from '@/shared/presentation/components/AppErrorBoundary';

const BrokenPage = (): never => {
  throw new Error('Falha simulada');
};

describe('AppErrorBoundary', () => {
  it('renders a safe recovery state when a route throws', () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);

    render(
      <AppErrorBoundary>
        <BrokenPage />
      </AppErrorBoundary>
    );

    expect(screen.getByRole('heading', {name: 'Não foi possível carregar esta tela'})).toBeInTheDocument();
  });

  it('resets error state when resetKey changes after navigation', () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);

    const {rerender} = render(
      <AppErrorBoundary resetKey="/organograma">
        <BrokenPage />
      </AppErrorBoundary>
    );

    expect(screen.getByRole('heading', {name: 'Não foi possível carregar esta tela'})).toBeInTheDocument();

    rerender(
      <AppErrorBoundary resetKey="/painel">
        <div>Painel saudável</div>
      </AppErrorBoundary>
    );

    expect(screen.getByText('Painel saudável')).toBeInTheDocument();
    expect(screen.queryByRole('heading', {name: 'Não foi possível carregar esta tela'})).not.toBeInTheDocument();
  });
});
