package br.com.nsfatima.gestao.iam.infrastructure.persistence.adapter;

import br.com.nsfatima.gestao.iam.domain.port.ConsultaNomeUsuarioPort;
import br.com.nsfatima.gestao.iam.infrastructure.persistence.entity.UsuarioEntity;
import br.com.nsfatima.gestao.iam.infrastructure.persistence.repository.UsuarioJpaRepository;
import org.springframework.stereotype.Component;

import java.util.HashMap;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

/** Adaptador JPA de {@link ConsultaNomeUsuarioPort}. */
@Component
public class ConsultaNomeUsuarioAdapter implements ConsultaNomeUsuarioPort {

    private final UsuarioJpaRepository repository;

    public ConsultaNomeUsuarioAdapter(UsuarioJpaRepository repository) {
        this.repository = repository;
    }

    @Override
    public Map<UUID, String> buscarUsernamesPorIds(Set<UUID> ids) {
        if (ids == null || ids.isEmpty()) {
            return Map.of();
        }
        Map<UUID, String> nomes = new HashMap<>();
        for (UsuarioEntity entity : repository.findAllById(ids)) {
            nomes.put(entity.getId(), entity.getUsername());
        }
        return nomes;
    }
}
