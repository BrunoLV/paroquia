package br.com.nsfatima.gestao.patrimonio.domain.policy;

import java.util.UUID;

/**
 * Contrato puro de autorização para gestão de ativos patrimoniais da paróquia.
 */
public interface AutorizacaoPatrimonioPolicy {

    /**
     * Verifica se o papel do ator confere alçada de alto nível em patrimônio.
     *
     * @param rawRole papel global ou organizacional do ator
     * @return true se for ator de alto nível
     */
    boolean isAtorDeAltoNivel(String rawRole);

    /**
     * Valida se o ator tem permissão para gerir bens da unidade territorial de custódia informada.
     *
     * @param rawRole papel global ou organizacional do ator
     * @param atorOrganizacaoId ID da organização vinculada ao ator
     * @param organizacaoId ID da unidade territorial de custódia do ativo
     */
    void assertPodeGerirPatrimonio(String rawRole, UUID atorOrganizacaoId, UUID organizacaoId);

    /**
     * Valida se o ator tem alçada canônica para desincorporar (alienar/baixar) bens da paróquia
     * (Cânn. 532, 1171, 1284 e 1291–1295): exclusivamente Pároco e Bispo Diocesano.
     *
     * @param rawRole papel global ou organizacional do ator
     */
    void assertPodeDesincorporarPatrimonio(String rawRole);
}
