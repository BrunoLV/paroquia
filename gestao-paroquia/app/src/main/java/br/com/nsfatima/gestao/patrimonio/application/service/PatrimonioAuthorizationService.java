package br.com.nsfatima.gestao.patrimonio.application.service;

import br.com.nsfatima.gestao.calendario.infrastructure.security.EventoActorContext;
import br.com.nsfatima.gestao.patrimonio.domain.policy.AutorizacaoPatrimonioPolicy;
import org.springframework.stereotype.Service;

import java.util.UUID;

/**
 * Serviço de aplicação que centraliza a autorização de patrimônio adaptando
 * o {@link EventoActorContext} para a {@link AutorizacaoPatrimonioPolicy}.
 */
@Service
public class PatrimonioAuthorizationService {

    private final AutorizacaoPatrimonioPolicy policy;

    public PatrimonioAuthorizationService(AutorizacaoPatrimonioPolicy policy) {
        this.policy = policy;
    }

    /**
     * Valida se o ator pode gerir o patrimônio da unidade indicada.
     *
     * @param actorContext contexto do ator autenticado
     * @param organizacaoId ID da unidade territorial
     */
    public void assertPodeGerirPatrimonio(EventoActorContext actorContext, UUID organizacaoId) {
        policy.assertPodeGerirPatrimonio(actorContext.role(), actorContext.organizationId(), organizacaoId);
    }

    /**
     * Valida se o ator possui alçada canônica para desincorporar (baixar/alienar) um bem.
     *
     * @param actorContext contexto do ator autenticado
     */
    public void assertPodeDesincorporarPatrimonio(EventoActorContext actorContext) {
        policy.assertPodeDesincorporarPatrimonio(actorContext.role());
    }

    /**
     * Indica se o ator é considerado de alto nível em patrimônio.
     *
     * @param actorContext contexto do ator autenticado
     * @return true se for alto nível
     */
    public boolean isAtorDeAltoNivel(EventoActorContext actorContext) {
        return policy.isAtorDeAltoNivel(actorContext.role());
    }
}
