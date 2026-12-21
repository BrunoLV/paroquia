import { describe, expect, it } from 'vitest';
import { cpfValido, inscricaoCatequeseSchema, turmaCatequeseSchema } from './catequeseSchemas';

describe('catequeseSchemas', () => {
  it('valida dígitos verificadores de CPF estritamente', () => {
    expect(cpfValido('52998224725')).toBe(true);
    expect(cpfValido('111.111.111-11')).toBe(false);
    expect(cpfValido('12345678900')).toBe(false);
    expect(cpfValido('')).toBe(false);
  });

  it('exige responsável legal e CPF válido para menor de 18 anos (LGPD Art. 14)', () => {
    const base = {
      catequizandoFielId: 'fiel-1',
      modalidade: 'INFANTIL_EUCARISTIA' as const,
      unidadeTerritorialId: 'uni-1',
      dataInscricao: '2026-04-01',
      jaBatizado: true,
      jaFezPrimeiraEucaristia: false,
      jaCrismado: false,
      condicaoCatecumenal: 'BATIZADO_EM_INICIACAO' as const,
      consentimentoLgpdAceito: true,
      menorDe18: true,
    };

    expect(inscricaoCatequeseSchema.safeParse({ ...base, responsavelNome: '', responsavelCpf: '' }).success).toBe(false);
    expect(inscricaoCatequeseSchema.safeParse({ ...base, responsavelNome: 'Maria Mãe', responsavelCpf: '52998224725' }).success).toBe(true);
  });

  it('permite abrir turma sem itinerário vinculado explicitando modelo pedagógico', () => {
    const parsed = turmaCatequeseSchema.safeParse({
      planoCatequeseId: 'p-1',
      unidadeTerritorialId: 'u-1',
      organizacaoId: 'o-1',
      codigo: 'CAT-ADU-2026-X',
      nome: 'Adultos Noite',
      modalidade: 'ADULTOS_IVC',
      modeloItinerario: 'PLANEJAMENTO_PROPRIO',
      dataInicio: '2026-04-01',
      capacidadeVagas: 20,
      status: 'INSCRICOES_ABERTAS',
    });
    expect(parsed.success).toBe(true);
  });
});
