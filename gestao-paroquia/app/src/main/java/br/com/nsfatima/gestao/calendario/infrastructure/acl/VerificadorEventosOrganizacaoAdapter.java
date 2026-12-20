package br.com.nsfatima.gestao.calendario.infrastructure.acl;

import br.com.nsfatima.gestao.calendario.infrastructure.persistence.repository.EventoJpaRepository;
import br.com.nsfatima.gestao.organizacao.domain.port.VerificadorEventosOrganizacaoPort;
import org.springframework.stereotype.Component;

import java.util.UUID;

/**
 * Adaptador ACL que informa existência de eventos vinculados a uma organização sem vazar JPA de {@code calendario}.
 */
@Component
public class VerificadorEventosOrganizacaoAdapter implements VerificadorEventosOrganizacaoPort {

    private final EventoJpaRepository eventoJpaRepository;

    public VerificadorEventosOrganizacaoAdapter(EventoJpaRepository eventoJpaRepository) {
        this.eventoJpaRepository = eventoJpaRepository;
    }

    @Override
    public boolean existeEventoPorOrganizacaoResponsavel(UUID organizacaoId) {
        return eventoJpaRepository.existsByOrganizacaoResponsavelId(organizacaoId);
    }
}
