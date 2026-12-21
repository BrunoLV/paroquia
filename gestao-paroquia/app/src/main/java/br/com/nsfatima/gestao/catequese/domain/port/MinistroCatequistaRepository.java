package br.com.nsfatima.gestao.catequese.domain.port;

import br.com.nsfatima.gestao.catequese.domain.model.MinistroCatequista;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

/** Porta de persistência para {@link MinistroCatequista}. */
public interface MinistroCatequistaRepository {
    MinistroCatequista salvar(MinistroCatequista ministro);

    Optional<MinistroCatequista> buscarPorId(UUID id);

    Optional<MinistroCatequista> buscarPorFielId(UUID fielId);

    List<MinistroCatequista> listarTodos();
}
