package br.com.nsfatima.gestao.observabilidade.domain.model;

import java.time.Instant;
import java.util.UUID;

/**
 * Representação pura de um registro da trilha de auditoria, desacoplada da entidade JPA
 * de persistência para preservar a fronteira hexagonal da camada {@code application}.
 */
public record AuditoriaOperacaoRegistro(
        UUID id,
        UUID organizacaoId,
        UUID eventoId,
        String recursoTipo,
        String recursoId,
        String acao,
        String resultado,
        String ator,
        UUID atorUsuarioId,
        String correlationId,
        String detalhesAuditaveisJson,
        Instant ocorridoEmUtc) {
}
