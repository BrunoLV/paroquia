package br.com.nsfatima.gestao.calendario.infrastructure.persistence.adapter;

import br.com.nsfatima.gestao.calendario.domain.port.ConsultaTituloEventoPort;
import br.com.nsfatima.gestao.calendario.infrastructure.persistence.entity.EventoEntity;
import br.com.nsfatima.gestao.calendario.infrastructure.persistence.repository.EventoJpaRepository;
import org.springframework.stereotype.Component;

import java.util.HashMap;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

/** Adaptador JPA de {@link ConsultaTituloEventoPort}. */
@Component
public class ConsultaTituloEventoAdapter implements ConsultaTituloEventoPort {

    private final EventoJpaRepository repository;

    public ConsultaTituloEventoAdapter(EventoJpaRepository repository) {
        this.repository = repository;
    }

    @Override
    public Map<UUID, String> buscarTitulosPorIds(Set<UUID> ids) {
        if (ids == null || ids.isEmpty()) {
            return Map.of();
        }
        Map<UUID, String> titulos = new HashMap<>();
        for (EventoEntity entity : repository.findAllById(ids)) {
            titulos.put(entity.getId(), entity.getTitulo());
        }
        return titulos;
    }
}
