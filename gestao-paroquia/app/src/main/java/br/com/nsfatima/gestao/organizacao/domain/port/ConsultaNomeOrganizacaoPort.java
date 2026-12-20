package br.com.nsfatima.gestao.organizacao.domain.port;

import java.util.Map;
import java.util.Set;
import java.util.UUID;

/** Porta de leitura pura para resolver nomes de organizações por ID sem expor JPA de {@code organizacao}. */
public interface ConsultaNomeOrganizacaoPort {

    /** Retorna mapa de {@code organizacaoId -> nome} para os identificadores encontrados. */
    Map<UUID, String> buscarNomesPorIds(Set<UUID> ids);
}
