package br.com.nsfatima.gestao.support.application.port.out;

import java.util.UUID;

/**
 * Porta de saída pura para anonimização de dados pessoais na trilha de consentimento LGPD,
 * evitando que {@code fiel} e {@code clero} dependam diretamente de repositórios JPA de {@code governanca}.
 */
public interface RegistroConsentimentoPort {

    /** Categoria do titular da trilha de consentimento (paridade estrita fiel/clérigo). */
    enum TipoTitular {
        FIEL,
        CLERIGO
    }

    /** Elimina dados pessoais identificáveis da trilha de consentimento preservando a prova do evento. */
    void anonimizarDadosPessoais(TipoTitular titular, UUID titularId);
}
