package br.com.nsfatima.gestao.observabilidade.domain.model;

import java.time.Instant;
import java.util.Map;
import java.util.UUID;

/**
 * Projeção de leitura de um registro da trilha de auditoria pertencente ao contexto {@code observabilidade},
 * evitando acoplamento com DTOs de API ou camadas internas de outros bounded contexts.
 */
public record AuditoriaOperacaoItem(
        UUID id,
        UUID organizacaoId,
        String recursoTipo,
        String recursoId,
        String acao,
        String resultado,
        String ator,
        String correlationId,
        Instant ocorridoEmUtc,
        Map<String, Object> detalhesAuditaveis) {
}
