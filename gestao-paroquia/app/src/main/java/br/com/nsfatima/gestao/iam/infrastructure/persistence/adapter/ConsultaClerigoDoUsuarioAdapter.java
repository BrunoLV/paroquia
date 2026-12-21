package br.com.nsfatima.gestao.iam.infrastructure.persistence.adapter;

import br.com.nsfatima.gestao.iam.domain.repository.ConsultaClerigoDoUsuarioPort;
import br.com.nsfatima.gestao.iam.infrastructure.persistence.repository.UsuarioJpaRepository;
import java.util.Optional;
import java.util.UUID;
import org.springframework.stereotype.Component;

/** Adaptador JPA da porta {@link ConsultaClerigoDoUsuarioPort}. */
@Component
public class ConsultaClerigoDoUsuarioAdapter implements ConsultaClerigoDoUsuarioPort {

    private final UsuarioJpaRepository usuarioRepository;

    public ConsultaClerigoDoUsuarioAdapter(UsuarioJpaRepository usuarioRepository) {
        this.usuarioRepository = usuarioRepository;
    }

    @Override
    public Optional<UUID> buscarClerigoIdPorUsuarioId(UUID usuarioId) {
        return usuarioRepository.findById(usuarioId).map(u -> u.getClerigoId());
    }
}
