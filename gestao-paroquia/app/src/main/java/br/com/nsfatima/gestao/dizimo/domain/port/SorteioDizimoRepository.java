package br.com.nsfatima.gestao.dizimo.domain.port;

import br.com.nsfatima.gestao.dizimo.domain.model.DizimistaId;
import br.com.nsfatima.gestao.dizimo.domain.model.SorteioDizimo;
import br.com.nsfatima.gestao.dizimo.domain.model.SorteioDizimoId;
import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.Set;

/** Porta de persistência pura da raiz {@link SorteioDizimo}. */
public interface SorteioDizimoRepository {

    SorteioDizimo salvar(SorteioDizimo sorteio);

    Optional<SorteioDizimo> buscarPorId(SorteioDizimoId id);

    List<SorteioDizimo> listarTodos();

    List<SorteioDizimo> listarPorGanhador(DizimistaId ganhadorId);

    Set<DizimistaId> listarGanhadoresDesde(Instant desde);
}
