package br.com.nsfatima.gestao.local.infrastructure.persistence.adapter;

import br.com.nsfatima.gestao.local.domain.port.ConsultaNomeLocalPort;
import br.com.nsfatima.gestao.local.infrastructure.persistence.entity.LocalEntity;
import br.com.nsfatima.gestao.local.infrastructure.persistence.repository.LocalJpaRepository;
import org.springframework.stereotype.Component;

import java.util.HashMap;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

/** Adaptador JPA de {@link ConsultaNomeLocalPort}. */
@Component
public class ConsultaNomeLocalAdapter implements ConsultaNomeLocalPort {

    private final LocalJpaRepository repository;

    public ConsultaNomeLocalAdapter(LocalJpaRepository repository) {
        this.repository = repository;
    }

    @Override
    public Map<UUID, String> buscarNomesPorIds(Set<UUID> ids) {
        if (ids == null || ids.isEmpty()) {
            return Map.of();
        }
        Map<UUID, String> nomes = new HashMap<>();
        for (LocalEntity entity : repository.findAllById(ids)) {
            nomes.put(entity.getId(), entity.getNome());
        }
        return nomes;
    }
}
