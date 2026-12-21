package br.com.nsfatima.gestao.fiel.domain.repository;

import br.com.nsfatima.gestao.fiel.domain.model.SacramentoDeclarado;
import java.util.Collection;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

/**
 * Porta pura das pendências de informação sacramental do fiel. "Aberta" é sempre o efetivo: pendências de
 * Batismo/Confirmação já comprovadas por assento selado deixam de ser listadas, sem escrita na leitura.
 */
public interface PendenciaSacramentalFielPort {

    /** Registra a pendência se ainda não houver uma aberta para o mesmo fiel e sacramento. */
    void registrarSeAusente(UUID fielId, SacramentoDeclarado sacramento, UUID inscricaoOrigemId);

    /** Pendências efetivamente abertas dos fiéis informados. */
    Map<UUID, Set<SacramentoDeclarado>> listarAbertasPorFieis(Collection<UUID> fielIds);

    /** Pendências efetivamente abertas de todos os fiéis. */
    Map<UUID, Set<SacramentoDeclarado>> listarTodasAbertas();

    /** Confirma manualmente a pendência (Primeira Eucaristia); {@code false} se não havia pendência aberta. */
    boolean confirmarManualmente(UUID fielId, SacramentoDeclarado sacramento, String ator);
}
