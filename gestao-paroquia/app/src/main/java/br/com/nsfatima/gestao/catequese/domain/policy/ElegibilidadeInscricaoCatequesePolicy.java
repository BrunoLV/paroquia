package br.com.nsfatima.gestao.catequese.domain.policy;

import br.com.nsfatima.gestao.catequese.domain.exception.CatequeseDomainException;
import br.com.nsfatima.gestao.catequese.domain.type.ModalidadeCatequese;

/**
 * Policy stateless: impede inscrição em catequese cujos sacramentos o fiel já recebeu
 * (Cân. 845: Batismo, Confirmação e, por coerência, a Eucaristia de iniciação não se repetem na iniciação cristã).
 */
public final class ElegibilidadeInscricaoCatequesePolicy {

    /** Sacramentos de iniciação já recebidos pelo fiel (declarados ou comprovados pelo histórico da catequese). */
    public record SacramentosRecebidos(boolean batizado, boolean primeiraEucaristia, boolean crismado) {
        public SacramentosRecebidos ou(SacramentosRecebidos outro) {
            return new SacramentosRecebidos(
                    batizado || outro.batizado,
                    primeiraEucaristia || outro.primeiraEucaristia,
                    crismado || outro.crismado);
        }
    }

    public void validar(ModalidadeCatequese modalidade, SacramentosRecebidos s) {
        switch (modalidade) {
            case INFANTIL_EUCARISTIA -> {
                if (s.primeiraEucaristia() || s.crismado()) {
                    throw new CatequeseDomainException(
                            "O fiel já recebeu a Primeira Eucaristia: "
                                    + "não pode se inscrever na catequese de Primeira Eucaristia.");
                }
            }
            case CRISMA_JOVENS, PERSEVERANCA -> {
                if (s.crismado()) {
                    throw new CatequeseDomainException(
                            "O fiel já é crismado: já recebeu os sacramentos aos quais esta catequese se destina.");
                }
            }
            case ADULTOS_IVC -> {
                if (s.batizado() && s.primeiraEucaristia() && s.crismado()) {
                    throw new CatequeseDomainException(
                            "O fiel já recebeu Batismo, Eucaristia e Crisma: "
                                    + "a iniciação cristã de adultos não se aplica.");
                }
            }
            default -> throw new IllegalStateException("Modalidade sem regra de elegibilidade: " + modalidade);
        }
    }
}
