package br.com.nsfatima.gestao.dizimo.domain.model;

import br.com.nsfatima.gestao.dizimo.domain.exception.DizimoDomainException;
import java.time.Instant;
import java.util.Objects;

/**
 * Value Object imutável de consentimento específico e destacado para adesão ao dízimo
 * (LGPD Art. 11, I — tratamento de convicção religiosa associada a informação financeira).
 */
public record ConsentimentoDizimo(
        boolean aceito,
        Instant dataHoraUtc,
        String versaoTermo
) {

    public static final String VERSAO_ATUAL = "v1.0";

    public ConsentimentoDizimo {
        if (!aceito) {
            throw new DizimoDomainException(
                    "O consentimento específico do titular é obrigatório para o cadastro "
                            + "de dizimista (LGPD Art. 11, I).");
        }
        Objects.requireNonNull(dataHoraUtc, "Data/hora do consentimento é obrigatória.");
        if (versaoTermo == null || versaoTermo.isBlank()) {
            throw new DizimoDomainException("Versão do termo de consentimento é obrigatória.");
        }
    }

    public static ConsentimentoDizimo registrar(Instant agora) {
        return new ConsentimentoDizimo(true, agora, VERSAO_ATUAL);
    }
}
