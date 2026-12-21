package br.com.nsfatima.gestao.clero.infrastructure.persistence.listener;

import br.com.nsfatima.gestao.clero.infrastructure.persistence.repository.SolicitacaoAjusteClericalJpaRepository;
import br.com.nsfatima.gestao.support.domain.event.ClerigoAnonimizadoEvent;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/** Elimina solicitações de ajuste clerical residuais na anonimização (paridade LGPD com fiel). */
@Component
public class LimparAjustesAoAnonimizarClerigoListener {

    private final SolicitacaoAjusteClericalJpaRepository ajusteRepository;

    public LimparAjustesAoAnonimizarClerigoListener(SolicitacaoAjusteClericalJpaRepository ajusteRepository) {
        this.ajusteRepository = ajusteRepository;
    }

    @EventListener
    @Transactional
    public void onClerigoAnonimizado(ClerigoAnonimizadoEvent event) {
        ajusteRepository.deleteByClerigoId(event.clerigoId());
    }
}
