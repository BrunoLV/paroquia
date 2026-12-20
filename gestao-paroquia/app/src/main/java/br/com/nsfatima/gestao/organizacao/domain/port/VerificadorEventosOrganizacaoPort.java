package br.com.nsfatima.gestao.organizacao.domain.port;

import java.util.UUID;

/**
 * Porta de saída para verificar se uma organização possui eventos vinculados antes da exclusão,
 * mantendo {@code organizacao} desacoplada da persistência de {@code calendario}.
 */
public interface VerificadorEventosOrganizacaoPort {

    /** Indica se existe ao menos um evento sob responsabilidade da organização informada. */
    boolean existeEventoPorOrganizacaoResponsavel(UUID organizacaoId);
}
