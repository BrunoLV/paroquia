package br.com.nsfatima.gestao.iam.domain.port;

import java.util.Map;
import java.util.Set;
import java.util.UUID;

/** Porta de leitura pura para resolver usernames de usuários por ID sem expor JPA de {@code iam}. */
public interface ConsultaNomeUsuarioPort {

    /** Retorna mapa de {@code usuarioId -> username} para os identificadores encontrados. */
    Map<UUID, String> buscarUsernamesPorIds(Set<UUID> ids);
}
