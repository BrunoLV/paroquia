package br.com.nsfatima.gestao.catequese.domain.port;

import br.com.nsfatima.gestao.catequese.domain.model.AgendamentoCelebracaoCatequese;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

/** Porta de persistência para {@link AgendamentoCelebracaoCatequese} e participantes. */
public interface CelebracaoCatequeseRepository {
    AgendamentoCelebracaoCatequese salvar(AgendamentoCelebracaoCatequese celebracao);

    Optional<AgendamentoCelebracaoCatequese> buscarPorId(UUID id);

    List<AgendamentoCelebracaoCatequese> listarTodas();

    List<AgendamentoCelebracaoCatequese> listarPorTurma(UUID turmaId);
}
