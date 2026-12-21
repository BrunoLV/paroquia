package br.com.nsfatima.gestao.catequese.infrastructure.persistence.repository;

import br.com.nsfatima.gestao.catequese.infrastructure.persistence.entity.EncontroTurmaEntity;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

/** Repositório JPA da agenda vinculada das turmas. */
public interface EncontroTurmaJpaRepository extends JpaRepository<EncontroTurmaEntity, UUID> {
    List<EncontroTurmaEntity> findByTurmaIdOrderByDataHoraInicioUtcAsc(UUID turmaId);
}
