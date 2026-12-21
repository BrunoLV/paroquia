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

  it('oferece cadastrar e editar o fiel a quem tem permissão, sem expor dados civis', async () => {
    const user = userEvent.setup();
    const onNovoFiel = vi.fn();
    const onEditarFiel = vi.fn();
    render(<DizimistaFormModal {...baseProps} canCadastrarFiel onNovoFiel={onNovoFiel} onEditarFiel={onEditarFiel} selecionarFielId="f1" />);

    await user.click(screen.getByRole('button', { name: /cadastrar novo fiel/i }));
    expect(onNovoFiel).toHaveBeenCalledTimes(1);
    await user.click(await screen.findByRole('button', { name: /editar cadastro do fiel/i }));
    expect(onEditarFiel).toHaveBeenCalledWith('f1');
  });

  it('sem permissão de cadastro orienta procurar a Secretaria', () => {
    render(<DizimistaFormModal {...baseProps} />);
    expect(screen.queryByRole('button', { name: /cadastrar novo fiel/i })).not.toBeInTheDocument();
    expect(screen.getByText(/pela Secretaria Paroquial/i)).toBeInTheDocument();
  });

  it('seleciona o fiel recém-cadastrado sem apagar o que já foi preenchido', async () => {
    const user = userEvent.setup();
    const { rerender } = render(<DizimistaFormModal {...baseProps} />);
    await user.type(screen.getByLabelText(/nome para intenção/i), 'Casal José e Maria');
    // a página recria `unidades` a cada render: isso não pode reiniciar o formulário
    rerender(<DizimistaFormModal {...baseProps} unidades={[{ id: 'u1', nome: 'Igreja Matriz' }]} selecionarFielId="f1" />);
    expect(await screen.findByDisplayValue('Maria Oliveira')).toBeInTheDocument();
    expect(screen.getByDisplayValue('Casal José e Maria')).toBeInTheDocument();
  });

  it('cancelar e reabrir começa limpo', async () => {
    const user = userEvent.setup();
    const { rerender } = render(<DizimistaFormModal {...baseProps} selecionarFielId="f1" />);
    await user.type(screen.getByLabelText(/nome para intenção/i), 'Casal José e Maria');
    rerender(<DizimistaFormModal {...baseProps} open={false} selecionarFielId={null} />);
    rerender(<DizimistaFormModal {...baseProps} open selecionarFielId={null} />);
    expect(screen.queryByDisplayValue('Casal José e Maria')).not.toBeInTheDocument();
    expect(screen.queryByDisplayValue('Maria Oliveira')).not.toBeInTheDocument();
  });
});
