package br.com.nsfatima.gestao.catequese.infrastructure.persistence.adapter;

import br.com.nsfatima.gestao.catequese.domain.model.PlanoCatequese;
import br.com.nsfatima.gestao.catequese.domain.port.PlanoCatequeseRepository;
import br.com.nsfatima.gestao.catequese.infrastructure.persistence.entity.PlanoCatequeseEntity;
import br.com.nsfatima.gestao.catequese.infrastructure.persistence.repository.PlanoCatequeseJpaRepository;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.stereotype.Component;

/** Adaptador JPA de {@link PlanoCatequeseRepository}. */
@Component
public class PlanoCatequeseRepositoryAdapter implements PlanoCatequeseRepository {

    private final PlanoCatequeseJpaRepository repository;

    public PlanoCatequeseRepositoryAdapter(PlanoCatequeseJpaRepository repository) {
        this.repository = repository;
    }

    @Override
    public PlanoCatequese salvar(PlanoCatequese plano) {
        return repository.save(PlanoCatequeseEntity.deDominio(plano)).paraDominio();
    }

    @Override
    public Optional<PlanoCatequese> buscarPorId(UUID id) {
        return repository.findById(id).map(PlanoCatequeseEntity::paraDominio);
    }

    @Override
    public List<PlanoCatequese> listarTodos() {
        return repository.findAllByOrderByAnoReferenciaDescTituloAsc().stream()
                .map(PlanoCatequeseEntity::paraDominio)
                .toList();
    }
}
