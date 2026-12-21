package br.com.nsfatima.gestao.fiel.domain.port;

import java.util.UUID;

/** Porta pura para aplicar salvaguarda de menor e registrar consentimento presencial na Secretaria (Art. 8º, § 2º). */
public interface FielConsentimentoSecretariaPort {

    void aplicarERegistrar(ComandoConsentimentoSecretaria comando);

    /** Comando imutável com os dados necessários para persistência e auditoria do consentimento presencial. */
    record ComandoConsentimentoSecretaria(
            UUID fielId,
            boolean termoAceito,
            boolean usoImagemAutorizado,
            boolean permitirDivulgacaoAniversario,
            String responsavelMenorNome,
            String responsavelMenorCpf,
            String ipOrigem,
            String userAgent,
            String ator) {
    }
}
