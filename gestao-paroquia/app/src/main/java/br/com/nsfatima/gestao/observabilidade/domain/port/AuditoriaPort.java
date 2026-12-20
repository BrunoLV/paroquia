package br.com.nsfatima.gestao.observabilidade.domain.port;

import java.util.Map;

/** Porta pura de registro de auditoria para desacoplar contextos consumidores da camada de aplicação. */
public interface AuditoriaPort {

    void log(String actor, String action, String target, String result, Map<String, Object> metadata);
}
