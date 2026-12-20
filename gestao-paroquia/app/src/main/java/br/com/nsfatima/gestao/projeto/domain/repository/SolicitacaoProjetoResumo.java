package br.com.nsfatima.gestao.projeto.domain.repository;

import java.time.Instant;
import java.util.UUID;

/** Projeção pura de uma solicitação de aprovação de projeto sem acoplamento à entidade JPA. */
public record SolicitacaoProjetoResumo(
        UUID id,
        UUID projetoId,
        String tipoSolicitacao,
        String status,
        String solicitanteId,
        Instant criadoEmUtc,
        Instant decididoEmUtc,
        String actionPayloadJson,
        Boolean cancelarEventosVinculados
) {
}
