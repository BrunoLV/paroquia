package br.com.nsfatima.gestao.calendario.domain.port;

import java.util.Map;
import java.util.Set;
import java.util.UUID;

/** Porta de leitura pura para resolver títulos de eventos por ID sem expor JPA de {@code calendario}. */
public interface ConsultaTituloEventoPort {

    /** Retorna mapa de {@code eventoId -> titulo} para os identificadores encontrados. */
    Map<UUID, String> buscarTitulosPorIds(Set<UUID> ids);
}
