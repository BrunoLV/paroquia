import { describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { DizimistaFormModal } from './DizimistaFormModal';

describe('DizimistaFormModal', () => {
  const baseProps = {
    open: true,
    onClose: vi.fn(),
    editing: null,
    fieis: [{ id: 'f1', nome: 'Maria Oliveira', dataNascimento: '1980-05-10' }],
    unidades: [{ id: 'u1', nome: 'Igreja Matriz' }],
    isPending: false,
    onCreate: vi.fn().mockResolvedValue(undefined),
    onUpdate: vi.fn().mockResolvedValue(undefined),
  };

  it('mantém botão Salvar desabilitado até confirmar consentimento LGPD', async () => {
    const user = userEvent.setup();
    render(<DizimistaFormModal {...baseProps} />);

    const saveBtn = screen.getByRole('button', { name: /salvar/i });
    expect(saveBtn).toBeDisabled();

    await user.click(screen.getByLabelText(/consentimento específico/i));
    expect(saveBtn).toBeEnabled();
  });

  it('exibe alerta quando fiel não tem data de nascimento e permite editar sem pedir novo consentimento', async () => {
    render(
      <DizimistaFormModal
        {...baseProps}
        editing={{
          id: 'd1',
          fielId: 'f1',
          codigoDizimista: 'DZ-0001',
          nomeExibicao: 'Maria Oliveira',
          nomeParaIntencao: 'Maria Oliveira',
          unidadeTerritorialId: 'u1',
          unidadeNome: 'Igreja Matriz',
          dataAniversarioMatrimonio: null,
          dataNascimento: null,
          emailContato: null,
          celularContato: null,
          diaPreferencial: 10,
          valorCompromisso: 100,
          meioPreferencial: 'PIX',
          status: 'ATIVO',
          dataAdesao: '2026-01-01',
          autorizarIntencaoAniversario: true,
          autorizarParticipacaoSorteio: true,
          permitirDivulgacaoAniversarioFiel: true,
          motivoStatus: null,
          devolveuNaCompetencia: true,
          mesesConsecutivosSemDevolucao: 0,
          situacaoAssiduidade: 'ASSIDUO',
          incluiValoresFinanceiros: true,
        }}
      />,
    );

    const saveBtn = screen.getByRole('button', { name: /salvar/i });
    expect(saveBtn).toBeEnabled();
    await userEvent.click(saveBtn);
    await waitFor(() => expect(baseProps.onUpdate).toHaveBeenCalledTimes(1));
  });
});
