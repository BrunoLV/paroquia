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

    /** Comando imutável para registro presencial ou administrativo de evento de consentimento (Art. 8º, § 2º). */
    record RegistroConsentimentoSecretariaComando(
            TipoTitular titular,
            UUID titularId,
            boolean termoAceito,
            boolean usoImagemAutorizado,
            boolean divulgacaoAniversarioAutorizada,
            String responsavelMenorNome,
            String responsavelMenorCpf,
            String ipOrigem,
            String userAgent,
            String ator) {
    }

    /** Elimina dados pessoais identificáveis da trilha de consentimento preservando a prova do evento. */
    void anonimizarDadosPessoais(TipoTitular titular, UUID titularId);

    /** Registra evento append-only de concessão ou revogação de consentimento colhido na Secretaria. */
    default void registrarEventoSecretaria(RegistroConsentimentoSecretariaComando comando) {
        // Implementação opcional para dublês unitários legados.
    }
}
