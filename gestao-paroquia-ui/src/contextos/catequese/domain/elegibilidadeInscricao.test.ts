import { describe, expect, it } from 'vitest';
import { motivoInelegibilidadeSacramental } from './elegibilidadeInscricao';

const nenhum = { jaBatizado: false, jaFezPrimeiraEucaristia: false, jaCrismado: false };
const eucaristia = { jaBatizado: true, jaFezPrimeiraEucaristia: true, jaCrismado: false };
const crismado = { jaBatizado: true, jaFezPrimeiraEucaristia: true, jaCrismado: true };

describe('motivoInelegibilidadeSacramental', () => {
  it('bloqueia 1ª Eucaristia para quem já comungou ou é crismado', () => {
    expect(motivoInelegibilidadeSacramental('INFANTIL_EUCARISTIA', eucaristia)).toMatch(/Primeira Eucaristia/);
    expect(motivoInelegibilidadeSacramental('INFANTIL_EUCARISTIA', crismado)).not.toBeNull();
    expect(motivoInelegibilidadeSacramental('INFANTIL_EUCARISTIA', { ...nenhum, jaBatizado: true })).toBeNull();
  });

  it('bloqueia Crisma e Perseverança para crismado, mas não para quem só comungou', () => {
    for (const m of ['CRISMA_JOVENS', 'PERSEVERANCA'] as const) {
      expect(motivoInelegibilidadeSacramental(m, crismado)).toMatch(/crismado/);
      expect(motivoInelegibilidadeSacramental(m, eucaristia)).toBeNull();
    }
  });

  it('bloqueia Adultos (IVC) apenas com iniciação cristã completa', () => {
    expect(motivoInelegibilidadeSacramental('ADULTOS_IVC', crismado)).not.toBeNull();
    expect(motivoInelegibilidadeSacramental('ADULTOS_IVC', eucaristia)).toBeNull();
    expect(motivoInelegibilidadeSacramental('ADULTOS_IVC', nenhum)).toBeNull();
  });
});
