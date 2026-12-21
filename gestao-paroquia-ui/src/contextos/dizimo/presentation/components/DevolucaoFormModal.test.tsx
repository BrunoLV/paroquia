import { describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { DevolucaoFormModal } from './DevolucaoFormModal';

describe('DevolucaoFormModal', () => {
  it('submete devolução válida pré-preenchida com o dizimista selecionado', async () => {
    const onSubmitPayload = vi.fn().mockResolvedValue(undefined);
    render(
      <DevolucaoFormModal
        open
        onClose={vi.fn()}
        dizimistas={[
          {
            id: 'dz1',
            fielId: 'f1',
            codigoDizimista: 'DZ-0001',
            nomeExibicao: 'Maria Oliveira',
            nomeParaIntencao: null,
            unidadeTerritorialId: 'u1',
            unidadeNome: 'Matriz',
            dataAniversarioMatrimonio: null,
            dataNascimento: null,
            emailContato: null,
            celularContato: null,
            diaPreferencial: 10,
            valorCompromisso: 120,
            meioPreferencial: 'PIX',
            status: 'ATIVO',
            dataAdesao: '2026-01-01',
            autorizarIntencaoAniversario: true,
            autorizarParticipacaoSorteio: true,
            permitirDivulgacaoAniversarioFiel: true,
            motivoStatus: null,
            devolveuNaCompetencia: false,
            mesesConsecutivosSemDevolucao: 1,
            situacaoAssiduidade: 'IRREGULAR',
            incluiValoresFinanceiros: true,
          },
        ]}
        unidades={[{ id: 'u1', nome: 'Matriz' }]}
        defaultDizimistaId="dz1"
        defaultCompetencia="2026-12"
        isPending={false}
        onSubmitPayload={onSubmitPayload}
      />,
    );

    await userEvent.click(screen.getByRole('button', { name: /registrar/i }));
    await waitFor(() =>
      expect(onSubmitPayload).toHaveBeenCalledWith(
        expect.objectContaining({
          dizimistaId: 'dz1',
          competencia: '2026-12',
          valor: 120,
          meioPagamento: 'PIX',
        }),
      ),
    );
  });
});
