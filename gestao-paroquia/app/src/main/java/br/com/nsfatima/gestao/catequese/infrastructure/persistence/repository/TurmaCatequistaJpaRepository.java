package br.com.nsfatima.gestao.catequese.infrastructure.persistence.repository;

import br.com.nsfatima.gestao.catequese.infrastructure.persistence.entity.TurmaCatequistaEntity;
import java.util.Collection;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

/** Repositório JPA de alocação de catequistas nas turmas. */
public interface TurmaCatequistaJpaRepository extends JpaRepository<TurmaCatequistaEntity, UUID> {
    List<TurmaCatequistaEntity> findByTurmaId(UUID turmaId);

    List<TurmaCatequistaEntity> findByTurmaIdIn(Collection<UUID> turmaIds);

    List<TurmaCatequistaEntity> findByFielId(UUID fielId);

    void deleteByTurmaId(UUID turmaId);
}
