package br.com.nsfatima.gestao.catequese.domain.port;

import br.com.nsfatima.gestao.catequese.domain.model.InscricaoCatequese;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

/** Porta de persistência para {@link InscricaoCatequese}. */
public interface InscricaoCatequeseRepository {
    InscricaoCatequese salvar(InscricaoCatequese inscricao);

    Optional<InscricaoCatequese> buscarPorId(UUID id);

    List<InscricaoCatequese> listarTodas();

    List<InscricaoCatequese> listarPorTurma(UUID turmaId);

    List<InscricaoCatequese> listarPorFiel(UUID fielId);
}
