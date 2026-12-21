package br.com.nsfatima.gestao.fiel.infrastructure.persistence.listener;

import br.com.nsfatima.gestao.fiel.infrastructure.persistence.repository.RelacionamentoFamiliarJpaRepository;
import br.com.nsfatima.gestao.support.domain.event.ClerigoAnonimizadoEvent;
import java.time.Instant;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/** Encerra vínculos familiares vigentes quando um clérigo é anonimizado (paridade LGPD). */
@Component
public class LimparRelacoesFamiliaresAoAnonimizarClerigoListener {

    private final RelacionamentoFamiliarJpaRepository relacionamentoRepository;

    public LimparRelacoesFamiliaresAoAnonimizarClerigoListener(
            RelacionamentoFamiliarJpaRepository relacionamentoRepository) {
        this.relacionamentoRepository = relacionamentoRepository;
    }

    @EventListener
    @Transactional
    public void onClerigoAnonimizado(ClerigoAnonimizadoEvent event) {
        Instant agora = Instant.now();
        relacionamentoRepository.findVigentesDaPessoa(event.clerigoId())
                .forEach(r -> r.setDeletedAt(agora));
    }
}
