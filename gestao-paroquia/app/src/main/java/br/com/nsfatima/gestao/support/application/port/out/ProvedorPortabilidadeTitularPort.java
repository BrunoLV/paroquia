package br.com.nsfatima.gestao.support.application.port.out;

import java.util.UUID;

/**
 * Porta de extensão para que outros bounded contexts anexem dados pessoais do titular ao payload
 * de portabilidade (LGPD Art. 18, V) sem acoplar o módulo {@code fiel} a cada domínio consumidor.
 */
public interface ProvedorPortabilidadeTitularPort {

    /** Chave sob a qual os dados serão expostos no mapa de {@code dadosAdicionais}. */
    String chave();

    /** Exporta os dados pertencentes ao titular identificado por {@code fielId}, ou {@code null} se ausentes. */
    Object exportarParaFiel(UUID fielId);

    /**
     * Exporta os dados pertencentes ao clérigo identificado por {@code clerigoId} (paridade LGPD Art. 18, V),
     * ou {@code null} quando este módulo não armazena dados de clérigos.
     */
    default Object exportarParaClerigo(UUID clerigoId) {
        return null;
    }
}
