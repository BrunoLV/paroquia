package br.com.nsfatima.gestao.support.domain.security;

import java.util.UUID;

/**
 * Contexto compartilhado do ator autenticado (Shared Kernel): identidade, papel resolvido e
 * escopo organizacional, independente de qualquer bounded context específico.
 *
 * @param actor identificador/login do usuário autenticado
 * @param role papel global ou organizacional resolvido
 * @param organizationType tipo da organização em que o papel é exercido
 * @param organizationId identificador da organização de escopo, ou {@code null} quando global
 * @param usuarioId identificador interno do usuário autenticado, quando disponível
 * @param igrejaVinculoId identificador do vínculo do usuário com a igreja, quando aplicável
 */
public record AtorContexto(
        String actor,
        String role,
        String organizationType,
        UUID organizationId,
        UUID usuarioId,
        UUID igrejaVinculoId) {
}
