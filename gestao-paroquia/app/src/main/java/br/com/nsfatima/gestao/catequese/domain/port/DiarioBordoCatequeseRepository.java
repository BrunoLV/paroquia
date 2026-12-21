package br.com.nsfatima.gestao.catequese.domain.port;

import br.com.nsfatima.gestao.catequese.domain.model.DiarioBordoCatequese;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

/** Porta de persistência para {@link DiarioBordoCatequese} e chamadas de presença. */
public interface DiarioBordoCatequeseRepository {
    DiarioBordoCatequese salvar(DiarioBordoCatequese registro);

    Optional<DiarioBordoCatequese> buscarPorId(UUID id);

    List<DiarioBordoCatequese> listarPorTurma(UUID turmaId);
}
