import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import PoliticaPrivacidadePage from './PoliticaPrivacidadePage';

vi.mock('@/contextos/governanca/presentation/hooks/useConfiguracaoParoquia', () => ({
  useConfiguracaoParoquia: () => ({
    configuracao: {
      nome: 'Paróquia Teste',
      diocese: 'Diocese Teste',
      dpoNome: 'DPO Teste',
      dpoEmail: 'dpo@teste.org.br',
      dpoTelefone: '(18) 3221-0000',
    },
  }),
}));

describe('PoliticaPrivacidadePage', () => {
  it('apresenta bases legais corretas sem citar Art. 7º IX nem Art. 11 § 4º', () => {
    render(
      <MemoryRouter>
        <PoliticaPrivacidadePage />
      </MemoryRouter>,
    );

    expect(screen.getByText(/Versão 1\.1/i)).toBeInTheDocument();
    expect(screen.getByText(/O legítimo interesse \(Art\. 7º, IX\) não é utilizado/i)).toBeInTheDocument();
    expect(screen.queryByText(/Art\. 11, § 4º/i)).not.toBeInTheDocument();
    expect(screen.getByText(/Cookies e Armazenamento Local/i)).toBeInTheDocument();
    expect(screen.getByText(/JSESSIONID/i)).toBeInTheDocument();
    expect(screen.getByText(/Art\. 18, § 2º/i)).toBeInTheDocument();
    expect(screen.getByText(/Art\. 20/i)).toBeInTheDocument();
  });
});
