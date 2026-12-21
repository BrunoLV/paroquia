package br.com.nsfatima.gestao.fiel.infrastructure.persistence.listener;

import br.com.nsfatima.gestao.fiel.infrastructure.persistence.repository.SolicitacaoAjusteCadastralJpaRepository;
import br.com.nsfatima.gestao.support.domain.event.FielAnonimizadoEvent;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/** Elimina solicitações de ajuste cadastral residuais quando um fiel é anonimizado (LGPD Arts. 16 e 18, VI). */
@Component
public class LimparAjustesAoAnonimizarFielListener {

    private final SolicitacaoAjusteCadastralJpaRepository ajusteRepository;

    public LimparAjustesAoAnonimizarFielListener(SolicitacaoAjusteCadastralJpaRepository ajusteRepository) {
        this.ajusteRepository = ajusteRepository;
    }

    @EventListener
    @Transactional
    public void onFielAnonimizado(FielAnonimizadoEvent event) {
        ajusteRepository.deleteByFielId(event.fielId());
    }
}
