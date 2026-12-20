package br.com.nsfatima.gestao.iam.infrastructure.persistence.adapter;

import br.com.nsfatima.gestao.iam.application.port.out.ConsultaCredencialUsuarioPort;
import br.com.nsfatima.gestao.iam.application.port.out.CredencialUsuario;
import br.com.nsfatima.gestao.iam.infrastructure.persistence.entity.UsuarioEntity;
import br.com.nsfatima.gestao.iam.infrastructure.persistence.repository.UsuarioJpaRepository;
import java.util.Optional;
import java.util.UUID;
import org.springframework.stereotype.Component;

/** Adaptador de persistência que implementa {@link ConsultaCredencialUsuarioPort} sobre JPA. */
@Component
public class ConsultaCredencialUsuarioAdapter implements ConsultaCredencialUsuarioPort {

    private final UsuarioJpaRepository usuarioRepository;

    public ConsultaCredencialUsuarioAdapter(UsuarioJpaRepository usuarioRepository) {
        this.usuarioRepository = usuarioRepository;
    }

    @Override
    public Optional<CredencialUsuario> buscarPorId(UUID usuarioId) {
        return usuarioRepository.findById(usuarioId).map(this::toCredencial);
    }

    @Override
    public Optional<CredencialUsuario> buscarPorUsernameIgnoreCase(String username) {
        return usuarioRepository.findByUsernameIgnoreCase(username).map(this::toCredencial);
    }

    private CredencialUsuario toCredencial(UsuarioEntity entity) {
        return new CredencialUsuario(entity.getId(), entity.getPasswordHash(), entity.isEnabled());
    }
}
