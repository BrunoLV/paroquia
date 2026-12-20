package br.com.nsfatima.gestao.calendario.infrastructure.acl;

import br.com.nsfatima.gestao.calendario.infrastructure.persistence.repository.EventoJpaRepository;
import br.com.nsfatima.gestao.local.domain.port.VerificadorUsoLocalEventosPort;
import org.springframework.stereotype.Component;

import java.time.Instant;
import java.util.UUID;

/**
 * Adaptador ACL que expõe consultas de uso de local sobre eventos sem vazar JPA de {@code calendario}.
 */
@Component
public class VerificadorUsoLocalEventosAdapter implements VerificadorUsoLocalEventosPort {

    private static final String STATUS_CANCELADO = "CANCELADO";

    private final EventoJpaRepository eventoJpaRepository;

    public VerificadorUsoLocalEventosAdapter(EventoJpaRepository eventoJpaRepository) {
        this.eventoJpaRepository = eventoJpaRepository;
    }

    @Override
    public boolean existeEventoComLocal(UUID localId) {
        return eventoJpaRepository.existsByLocalId(localId);
    }

    @Override
    public boolean existeEventoFuturoComLocal(UUID localId, Instant agora) {
        return eventoJpaRepository.existsByLocalIdAndFimUtcGreaterThanAndStatusNot(localId, agora, STATUS_CANCELADO);
    }
}
