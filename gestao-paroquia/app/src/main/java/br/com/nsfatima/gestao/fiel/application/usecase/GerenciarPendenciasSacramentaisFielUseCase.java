package br.com.nsfatima.gestao.fiel.application.usecase;

import br.com.nsfatima.gestao.fiel.domain.model.SacramentoDeclarado;
import br.com.nsfatima.gestao.fiel.domain.repository.PendenciaSacramentalFielPort;
import br.com.nsfatima.gestao.support.application.port.out.ResolvedorAtorPort;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import org.springframework.stereotype.Service;

/** Consulta e confirmação manual das pendências de informação sacramental do fiel. */
@Service
public class GerenciarPendenciasSacramentaisFielUseCase {

    private final PendenciaSacramentalFielPort pendencias;
    private final ResolvedorAtorPort ator;

    public GerenciarPendenciasSacramentaisFielUseCase(
            PendenciaSacramentalFielPort pendencias, ResolvedorAtorPort ator) {
        this.pendencias = pendencias;
        this.ator = ator;
    }

    public Map<UUID, Set<SacramentoDeclarado>> listarTodas() {
        return pendencias.listarTodasAbertas();
    }

    /** Confirma a Primeira Eucaristia (sem assento); Batismo e Confirmação só se resolvem por assento selado. */
    public boolean confirmarPrimeiraEucaristia(UUID fielId) {
        return pendencias.confirmarManualmente(
                fielId, SacramentoDeclarado.PRIMEIRA_EUCARISTIA, ator.resolverObrigatorio().actor());
    }
}
