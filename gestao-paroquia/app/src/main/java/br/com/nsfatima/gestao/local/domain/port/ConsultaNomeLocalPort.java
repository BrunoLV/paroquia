package br.com.nsfatima.gestao.local.domain.port;

import java.util.Map;
import java.util.Set;
import java.util.UUID;

/** Porta de leitura pura para resolver nomes de locais por ID sem expor JPA de {@code local}. */
public interface ConsultaNomeLocalPort {

    /** Retorna mapa de {@code localId -> nome} para os identificadores encontrados. */
    Map<UUID, String> buscarNomesPorIds(Set<UUID> ids);
}
