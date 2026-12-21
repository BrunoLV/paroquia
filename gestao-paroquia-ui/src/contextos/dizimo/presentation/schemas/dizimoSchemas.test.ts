import { describe, expect, it } from 'vitest';
import {
  devolucaoFormSchema,
  dizimistaFormSchema,
  estornoDevolucaoSchema,
  sorteioFormSchema,
} from './dizimoSchemas';

describe('dizimoSchemas', () => {
  it('valida cadastro de dizimista com dia e valor opcionais válidos', () => {
    const res = dizimistaFormSchema.safeParse({
      fielId: '11111111-1111-1111-1111-111111111111',
      unidadeTerritorialId: '22222222-2222-2222-2222-222222222222',
      diaPreferencial: '10',
      valorCompromisso: '150,50',
      meioPreferencial: 'PIX',
      consentimentoAceito: true,
      autorizarIntencaoAniversario: true,
      autorizarParticipacaoSorteio: false,
    });
    expect(res.success).toBe(true);
  });

  it('rejeita dia preferencial fora de 1 a 28', () => {
    const res = dizimistaFormSchema.safeParse({
      fielId: '1',
      unidadeTerritorialId: '2',
      diaPreferencial: '30',
      consentimentoAceito: true,
      autorizarIntencaoAniversario: false,
      autorizarParticipacaoSorteio: false,
    });
    expect(res.success).toBe(false);
  });

  it('valida devolução e rejeita valor zero ou competência inválida', () => {
    expect(
      devolucaoFormSchema.safeParse({
        dizimistaId: '1',
        competencia: '2026-12',
        tipoDevolucao: 'MENSAL',
        valor: '100',
        dataDevolucao: '2026-12-10',
        meioPagamento: 'PIX',
      }).success,
    ).toBe(true);
    expect(
      devolucaoFormSchema.safeParse({
        dizimistaId: '1',
        competencia: '12-2026',
        tipoDevolucao: 'MENSAL',
        valor: '0',
        dataDevolucao: '2026-12-10',
        meioPagamento: 'PIX',
      }).success,
    ).toBe(false);
  });

  it('exige justificativa mínima no estorno e descrição no sorteio', () => {
    expect(estornoDevolucaoSchema.safeParse({ motivo: 'abc' }).success).toBe(false);
    expect(estornoDevolucaoSchema.safeParse({ motivo: 'Duplicidade de lançamento' }).success).toBe(true);
    expect(
      sorteioFormSchema.safeParse({
        competencia: '2026-12',
        descricaoPresente: 'Bíblia Pastoral',
        criterioElegibilidade: 'COM_DEVOLUCAO_NA_COMPETENCIA',
        excluirGanhadoresMeses: '12',
      }).success,
    ).toBe(true);
  });
});
