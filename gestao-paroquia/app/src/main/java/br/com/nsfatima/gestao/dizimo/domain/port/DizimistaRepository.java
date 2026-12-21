package br.com.nsfatima.gestao.dizimo.domain.port;

import br.com.nsfatima.gestao.dizimo.domain.model.Dizimista;
import br.com.nsfatima.gestao.dizimo.domain.model.DizimistaId;
import br.com.nsfatima.gestao.dizimo.domain.type.StatusDizimista;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

/** Porta de persistência pura da raiz {@link Dizimista}. */
public interface DizimistaRepository {

    Dizimista salvar(Dizimista dizimista);

    Optional<Dizimista> buscarPorId(DizimistaId id);

    Optional<Dizimista> buscarPorFielId(UUID fielId);

    List<Dizimista> listarTodos();

    List<Dizimista> listarPorStatus(StatusDizimista status);

    boolean existePorFielId(UUID fielId);

    long contarTotal();

    boolean existePorCodigo(String codigoDizimista);
}
