import { render, screen } from '@testing-library/react';
import EmailIcon from '@mui/icons-material/Email';
import InfoField from './InfoField';

describe('InfoField', () => {
  it('exibe rótulo, ícone e valor informado', () => {
    render(<InfoField label="E-mail" icon={<EmailIcon fontSize="inherit" />} value="contato@paroquia.org.br" />);

    expect(screen.getByText('E-mail')).toBeInTheDocument();
    expect(screen.getByText('contato@paroquia.org.br')).toBeInTheDocument();
  });

  it('exibe hífen como fallback quando valor é nulo ou indefinido', () => {
    render(<InfoField label="Telefone" value={undefined} />);

    expect(screen.getByText('-')).toBeInTheDocument();
  });
});
