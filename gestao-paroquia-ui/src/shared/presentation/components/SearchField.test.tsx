import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';
import SearchField from './SearchField';

describe('SearchField', () => {
  it('renderiza landmark de pesquisa, nome acessível e permite limpar imediatamente', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();

    render(<SearchField value="Maria" onChange={onChange} placeholder="Buscar fiéis..." />);

    expect(screen.getByRole('search')).toBeInTheDocument();
    expect(screen.getByRole('searchbox', { name: 'Buscar fiéis...' })).toHaveValue('Maria');

    await user.click(screen.getByRole('button', { name: 'Limpar pesquisa' }));
    expect(onChange).toHaveBeenCalledWith('');
  });
});
