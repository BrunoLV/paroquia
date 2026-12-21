package br.com.nsfatima.gestao.catequese.infrastructure.persistence.adapter;

import br.com.nsfatima.gestao.catequese.domain.model.InscricaoCatequese;
import br.com.nsfatima.gestao.catequese.domain.port.InscricaoCatequeseRepository;
import br.com.nsfatima.gestao.catequese.infrastructure.persistence.entity.InscricaoCatequeseEntity;
import br.com.nsfatima.gestao.catequese.infrastructure.persistence.repository.InscricaoCatequeseJpaRepository;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.stereotype.Component;

/** Adaptador JPA de {@link InscricaoCatequeseRepository}. */
@Component
public class InscricaoCatequeseRepositoryAdapter implements InscricaoCatequeseRepository {

    private final InscricaoCatequeseJpaRepository repository;

    public InscricaoCatequeseRepositoryAdapter(InscricaoCatequeseJpaRepository repository) {
        this.repository = repository;
    }

    @Override
    public InscricaoCatequese salvar(InscricaoCatequese inscricao) {
        return repository.save(InscricaoCatequeseEntity.deDominio(inscricao)).paraDominio();
    }

    @Override
    public Optional<InscricaoCatequese> buscarPorId(UUID id) {
        return repository.findById(id).map(InscricaoCatequeseEntity::paraDominio);
    }

    @Override
    public List<InscricaoCatequese> listarTodas() {
        return repository.findAllByOrderByDataInscricaoDesc().stream()
                .map(InscricaoCatequeseEntity::paraDominio)
                .toList();
    }

    @Override
    public List<InscricaoCatequese> listarPorTurma(UUID turmaId) {
        return repository.findByTurmaIdOrderByDataInscricaoAsc(turmaId).stream()
                .map(InscricaoCatequeseEntity::paraDominio)
                .toList();
    }

    @Override
    public List<InscricaoCatequese> listarPorFiel(UUID fielId) {
        return repository.findByCatequizandoFielIdOrderByDataInscricaoDesc(fielId).stream()
                .map(InscricaoCatequeseEntity::paraDominio)
                .toList();
    }
}
