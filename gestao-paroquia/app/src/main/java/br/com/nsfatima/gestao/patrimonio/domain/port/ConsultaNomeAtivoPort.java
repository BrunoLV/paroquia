package br.com.nsfatima.gestao.patrimonio.domain.port;

import java.util.Map;
import java.util.Set;
import java.util.UUID;

/** Porta de leitura pura para resolver nomes de ativos patrimoniais por ID sem expor JPA de {@code patrimonio}. */
public interface ConsultaNomeAtivoPort {

    /** Retorna mapa de {@code ativoId -> nome} para os identificadores encontrados. */
    Map<UUID, String> buscarNomesPorIds(Set<UUID> ids);
}
