package br.com.nsfatima.gestao.iam.infrastructure.persistence.adapter;

import br.com.nsfatima.gestao.iam.domain.repository.ConsultaFielDoUsuarioPort;
import br.com.nsfatima.gestao.iam.infrastructure.persistence.entity.UsuarioEntity;
import br.com.nsfatima.gestao.iam.infrastructure.persistence.repository.UsuarioJpaRepository;
import java.util.Optional;
import java.util.UUID;
import org.springframework.stereotype.Component;

/** Adaptador JPA de {@link ConsultaFielDoUsuarioPort}. */
@Component
public class ConsultaFielDoUsuarioAdapter implements ConsultaFielDoUsuarioPort {

    private final UsuarioJpaRepository usuarioRepository;

    public ConsultaFielDoUsuarioAdapter(UsuarioJpaRepository usuarioRepository) {
        this.usuarioRepository = usuarioRepository;
    }

    @Override
    public Optional<UUID> buscarFielIdPorUsuarioId(UUID usuarioId) {
        return usuarioRepository.findById(usuarioId).map(UsuarioEntity::getFielId);
    }
}
