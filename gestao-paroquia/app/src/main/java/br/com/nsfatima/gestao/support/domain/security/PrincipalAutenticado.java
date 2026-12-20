package br.com.nsfatima.gestao.support.domain.security;

import java.util.Optional;
import java.util.UUID;

/**
 * Contrato puro do principal autenticado no Shared Kernel, evitando acoplamento de {@code support}
 * e {@code observabilidade} com a implementação concreta de segurança em {@code iam}.
 */
public interface PrincipalAutenticado {

    /**
     * Retorna o identificador do usuário autenticado.
     */
    UUID getUsuarioId();

    /**
     * Retorna o identificador da organização primária vinculada ao usuário, quando existir.
     */
    Optional<UUID> getOrganizacaoPrimariaId();
}
