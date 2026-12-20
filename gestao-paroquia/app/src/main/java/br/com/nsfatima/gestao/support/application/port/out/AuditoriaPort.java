package br.com.nsfatima.gestao.support.application.port.out;

import java.util.Map;

/**
 * Porta de saída pura para registro de eventos auditáveis em qualquer bounded context,
 * evitando dependência direta de serviços concretos do contexto {@code observabilidade}.
 */
public interface AuditoriaPort {

    /**
     * Registra uma operação auditável sem metadados adicionais.
     */
    default void log(String actor, String action, String target, String result) {
        log(actor, action, target, result, Map.of());
    }

    /**
     * Registra uma operação auditável com metadados adicionais.
     */
    void log(String actor, String action, String target, String result, Map<String, Object> metadata);
}
