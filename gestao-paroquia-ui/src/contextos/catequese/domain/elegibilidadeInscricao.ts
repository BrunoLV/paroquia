import type { ModalidadeCatequese } from './catequese';

export interface SacramentosRecebidos {
  jaBatizado: boolean;
  jaFezPrimeiraEucaristia: boolean;
  jaCrismado: boolean;
}

/**
 * Espelha `ElegibilidadeInscricaoCatequesePolicy` (backend, autoritativa): a catequese não se repete
 * para quem já recebeu os sacramentos aos quais se destina. Retorna a mensagem de bloqueio ou `null`.
 */
export const motivoInelegibilidadeSacramental = (
  modalidade: ModalidadeCatequese,
  s: SacramentosRecebidos,
): string | null => {
  switch (modalidade) {
    case 'INFANTIL_EUCARISTIA':
      return s.jaFezPrimeiraEucaristia || s.jaCrismado
        ? 'O fiel já recebeu a Primeira Eucaristia: não pode se inscrever na catequese de Primeira Eucaristia.'
        : null;
    case 'CRISMA_JOVENS':
    case 'PERSEVERANCA':
      return s.jaCrismado
        ? 'O fiel já é crismado: já recebeu os sacramentos aos quais esta catequese se destina.'
        : null;
    case 'ADULTOS_IVC':
      return s.jaBatizado && s.jaFezPrimeiraEucaristia && s.jaCrismado
        ? 'O fiel já recebeu Batismo, Eucaristia e Crisma: a iniciação cristã de adultos não se aplica.'
        : null;
  }
};
