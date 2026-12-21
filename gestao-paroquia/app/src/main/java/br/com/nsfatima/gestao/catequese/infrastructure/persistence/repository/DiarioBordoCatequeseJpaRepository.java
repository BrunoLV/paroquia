package br.com.nsfatima.gestao.catequese.infrastructure.persistence.repository;

import br.com.nsfatima.gestao.catequese.infrastructure.persistence.entity.DiarioBordoCatequeseEntity;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

/** Repositório JPA do diário de bordo das turmas. */
public interface DiarioBordoCatequeseJpaRepository extends JpaRepository<DiarioBordoCatequeseEntity, UUID> {
    List<DiarioBordoCatequeseEntity> findByTurmaIdOrderByDataAtividadeDesc(UUID turmaId);
}
