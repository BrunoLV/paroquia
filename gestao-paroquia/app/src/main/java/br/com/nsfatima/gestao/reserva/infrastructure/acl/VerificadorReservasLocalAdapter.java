package br.com.nsfatima.gestao.reserva.infrastructure.acl;

import br.com.nsfatima.gestao.local.domain.port.VerificadorReservasLocalPort;
import br.com.nsfatima.gestao.reserva.infrastructure.persistence.repository.ReservaJpaRepository;
import org.springframework.stereotype.Component;

import java.time.Instant;
import java.util.UUID;

/**
 * Adaptador ACL que expõe verificação de reservas ativas de local sem vazar JPA de {@code reserva}.
 */
@Component
public class VerificadorReservasLocalAdapter implements VerificadorReservasLocalPort {

    private final ReservaJpaRepository reservaJpaRepository;

    public VerificadorReservasLocalAdapter(ReservaJpaRepository reservaJpaRepository) {
        this.reservaJpaRepository = reservaJpaRepository;
    }

    @Override
    public boolean existeReservaAtivaDeLocalAte(UUID localId, Instant agora) {
        return reservaJpaRepository.existeReservaAtivaDeLocalAte(localId, agora);
    }
}
