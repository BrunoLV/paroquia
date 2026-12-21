import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import InboxIcon from '@mui/icons-material/Inbox';
import AddIcon from '@mui/icons-material/Add';
import { vi } from 'vitest';
import ActionButton from './ActionButton';
import EmptyState from './EmptyState';

describe('EmptyState', () => {
  it('renderiza título, descrição e ação opcional', async () => {
    const user = userEvent.setup();
    const onAction = vi.fn();

    render(
      <EmptyState
        icon={<InboxIcon />}
        title="Nenhum registro encontrado"
        description="Ajuste os filtros ou cadastre um novo item."
        action={<ActionButton title="Novo item" icon={<AddIcon />} onClick={onAction} />}
      />
    );

    expect(screen.getByText('Nenhum registro encontrado')).toBeInTheDocument();
    expect(screen.getByText('Ajuste os filtros ou cadastre um novo item.')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Novo item' }));
    expect(onAction).toHaveBeenCalledTimes(1);
  });
});
