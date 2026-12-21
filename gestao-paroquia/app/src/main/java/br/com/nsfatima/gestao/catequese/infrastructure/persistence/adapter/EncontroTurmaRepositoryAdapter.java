package br.com.nsfatima.gestao.catequese.infrastructure.persistence.adapter;

import br.com.nsfatima.gestao.catequese.domain.model.EncontroTurma;
import br.com.nsfatima.gestao.catequese.domain.port.EncontroTurmaRepository;
import br.com.nsfatima.gestao.catequese.infrastructure.persistence.entity.EncontroTurmaEntity;
import br.com.nsfatima.gestao.catequese.infrastructure.persistence.repository.EncontroTurmaJpaRepository;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.stereotype.Component;

/** Adaptador JPA de {@link EncontroTurmaRepository}. */
@Component
public class EncontroTurmaRepositoryAdapter implements EncontroTurmaRepository {

    private final EncontroTurmaJpaRepository repository;

    public EncontroTurmaRepositoryAdapter(EncontroTurmaJpaRepository repository) {
        this.repository = repository;
    }

    @Override
    public EncontroTurma salvar(EncontroTurma encontro) {
        return repository.save(EncontroTurmaEntity.deDominio(encontro)).paraDominio();
    }

    @Override
    public Optional<EncontroTurma> buscarPorId(UUID id) {
        return repository.findById(id).map(EncontroTurmaEntity::paraDominio);
    }

    @Override
    public List<EncontroTurma> listarPorTurma(UUID turmaId) {
        return repository.findByTurmaIdOrderByDataHoraInicioUtcAsc(turmaId).stream()
                .map(EncontroTurmaEntity::paraDominio)
                .toList();
    }
}
