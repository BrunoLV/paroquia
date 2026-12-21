package br.com.nsfatima.gestao.catequese.domain.policy;

import br.com.nsfatima.gestao.catequese.domain.exception.CatequeseDomainException;
import br.com.nsfatima.gestao.catequese.domain.type.StatusInscricaoCatequese;
import br.com.nsfatima.gestao.catequese.domain.type.TipoCelebracaoCatequese;

/**
 * Policy stateless que orienta elegibilidade para celebrações e sacramentos na catequese
 * (Cânn. 851, 865-868, 882-891, 913-914 CIC). Não cria critérios punitivos nem exige taxas (Cân. 848).
 */
public final class PoliticaElegibilidadeCelebracaoCatequese {

    public void validarParticipante(
            TipoCelebracaoCatequese tipo,
            boolean jaBatizado,
            boolean jaCrismado,
            StatusInscricaoCatequese statusInscricao) {
        if (statusInscricao == StatusInscricaoCatequese.DESLIGADA) {
            throw new CatequeseDomainException("Catequizando desligado não pode ser incluído em celebração.");
        }
        if (tipo == TipoCelebracaoCatequese.BATISMO && jaBatizado) {
            throw new CatequeseDomainException(
                    "O Batismo não pode ser repetido para catequizando já batizado (Cân. 845).");
        }
        if (tipo == TipoCelebracaoCatequese.CONFIRMACAO && jaCrismado) {
            throw new CatequeseDomainException(
                    "A Confirmação não pode ser repetida para catequizando já crismado (Cân. 845).");
        }
        if (tipo == TipoCelebracaoCatequese.PRIMEIRA_EUCARISTIA && !jaBatizado) {
            throw new CatequeseDomainException(
                    "A Primeira Eucaristia requer Batismo prévio ou agendado anteriormente (Cân. 842 §1).");
        }
    }

    /** Indica se o tipo de celebração gera rascunho de assento no módulo {@code sacramento} (Cân. 535). */
    public boolean permiteGerarRascunhoAssento(TipoCelebracaoCatequese tipo) {
        return tipo == TipoCelebracaoCatequese.BATISMO || tipo == TipoCelebracaoCatequese.CONFIRMACAO;
    }
}
