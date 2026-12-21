package br.com.nsfatima.gestao.iam.infrastructure.persistence.listener;

import br.com.nsfatima.gestao.iam.infrastructure.persistence.repository.UsuarioJpaRepository;
import br.com.nsfatima.gestao.support.domain.event.ClerigoAnonimizadoEvent;
import br.com.nsfatima.gestao.support.domain.event.FielAnonimizadoEvent;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/** Desativa e anonimiza contas de usuário quando um fiel ou clérigo é anonimizado (LGPD Art. 16). */
@Component
public class AnonimizarUsuarioAoAnonimizarTitularListener {

    private final UsuarioJpaRepository usuarioRepository;

    public AnonimizarUsuarioAoAnonimizarTitularListener(UsuarioJpaRepository usuarioRepository) {
        this.usuarioRepository = usuarioRepository;
    }

    @EventListener
    @Transactional
    public void onFielAnonimizado(FielAnonimizadoEvent event) {
        usuarioRepository.findByFielId(event.fielId()).ifPresent(usuario -> {
            usuario.anonimizarConta();
            usuarioRepository.save(usuario);
        });
    }

    @EventListener
    @Transactional
    public void onClerigoAnonimizado(ClerigoAnonimizadoEvent event) {
        usuarioRepository.findByClerigoId(event.clerigoId()).ifPresent(usuario -> {
            usuario.anonimizarConta();
            usuarioRepository.save(usuario);
        });
    }
}
