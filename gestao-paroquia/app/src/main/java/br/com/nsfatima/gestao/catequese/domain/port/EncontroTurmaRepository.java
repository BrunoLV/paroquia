package br.com.nsfatima.gestao.catequese.domain.port;

import br.com.nsfatima.gestao.catequese.domain.model.EncontroTurma;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

/** Porta de persistência para {@link EncontroTurma} (agenda vinculada da turma). */
public interface EncontroTurmaRepository {
    EncontroTurma salvar(EncontroTurma encontro);

    Optional<EncontroTurma> buscarPorId(UUID id);

    List<EncontroTurma> listarPorTurma(UUID turmaId);
}
