package br.com.nsfatima.gestao.patrimonio.infrastructure.persistence.adapter;

import br.com.nsfatima.gestao.patrimonio.domain.port.ConsultaNomeAtivoPort;
import br.com.nsfatima.gestao.patrimonio.infrastructure.persistence.entity.AtivoPatrimonialEntity;
import br.com.nsfatima.gestao.patrimonio.infrastructure.persistence.repository.AtivoPatrimonialJpaRepository;
import org.springframework.stereotype.Component;

import java.util.HashMap;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

/** Adaptador JPA de {@link ConsultaNomeAtivoPort}. */
@Component
public class ConsultaNomeAtivoAdapter implements ConsultaNomeAtivoPort {

    private final AtivoPatrimonialJpaRepository repository;

    public ConsultaNomeAtivoAdapter(AtivoPatrimonialJpaRepository repository) {
        this.repository = repository;
    }

    @Override
    public Map<UUID, String> buscarNomesPorIds(Set<UUID> ids) {
        if (ids == null || ids.isEmpty()) {
            return Map.of();
        }
        Map<UUID, String> nomes = new HashMap<>();
        for (AtivoPatrimonialEntity entity : repository.findAllById(ids)) {
            nomes.put(entity.getId(), entity.getNome());
        }
        return nomes;
    }
}
