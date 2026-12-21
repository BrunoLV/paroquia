package br.com.nsfatima.gestao.dizimo.domain.policy;

import br.com.nsfatima.gestao.dizimo.domain.model.Dizimista;
import br.com.nsfatima.gestao.dizimo.domain.model.DizimistaId;
import br.com.nsfatima.gestao.dizimo.domain.type.CriterioElegibilidadeSorteio;
import br.com.nsfatima.gestao.dizimo.domain.type.StatusDizimista;
import java.util.List;
import java.util.Set;
import java.util.UUID;

/**
 * Policy stateless que determina quais dizimistas entram na urna do sorteio mensal de lembranças
 * comunitárias (LGPD opt-in obrigatório + rodízio justo + filtro opcional de comunidade e devolução).
 */
public final class PoliticaElegibilidadeSorteio {

    public List<Dizimista> filtrarElegiveis(
            List<Dizimista> dizimistas,
            FiltroElegibilidade filtro) {
        return dizimistas.stream()
                .filter(d -> d.getStatus() == StatusDizimista.ATIVO)
                .filter(Dizimista::isAutorizarParticipacaoSorteio)
                .filter(d -> filtro.unidadeTerritorialId() == null
                        || filtro.unidadeTerritorialId().equals(d.getUnidadeTerritorialId()))
                .filter(d -> !filtro.ganhadoresRecentes().contains(d.getId()))
                .filter(d -> filtro.criterio() == CriterioElegibilidadeSorteio.TODOS_ATIVOS_AUTORIZADOS
                        || filtro.dizimistasComDevolucaoNaCompetencia().contains(d.getId()))
                .toList();
    }

    public record FiltroElegibilidade(
            CriterioElegibilidadeSorteio criterio,
            UUID unidadeTerritorialId,
            Set<DizimistaId> dizimistasComDevolucaoNaCompetencia,
            Set<DizimistaId> ganhadoresRecentes
    ) {
    }
}
