package br.com.nsfatima.gestao.catequese.domain.port;

import br.com.nsfatima.gestao.catequese.domain.model.TurmaCatequese;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import java.util.UUID;

/** Porta de persistência para {@link TurmaCatequese} e suas alocações de catequistas. */
public interface TurmaCatequeseRepository {
    TurmaCatequese salvar(TurmaCatequese turma);

    Optional<TurmaCatequese> buscarPorId(UUID id);

    List<TurmaCatequese> listarTodas();

    Set<UUID> listarTurmaIdsPorCatequistaFielId(UUID fielId);

    boolean existePorCodigo(String codigo);
}
