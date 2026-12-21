package br.com.nsfatima.gestao.catequese.domain.port;

import br.com.nsfatima.gestao.catequese.domain.model.PlanoCatequese;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

/** Porta de persistência para {@link PlanoCatequese}. */
public interface PlanoCatequeseRepository {
    PlanoCatequese salvar(PlanoCatequese plano);

    Optional<PlanoCatequese> buscarPorId(UUID id);

    List<PlanoCatequese> listarTodos();
}
