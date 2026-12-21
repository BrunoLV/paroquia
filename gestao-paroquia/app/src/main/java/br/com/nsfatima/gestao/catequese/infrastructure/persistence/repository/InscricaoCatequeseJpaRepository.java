package br.com.nsfatima.gestao.catequese.infrastructure.persistence.repository;

import br.com.nsfatima.gestao.catequese.infrastructure.persistence.entity.InscricaoCatequeseEntity;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

/** Repositório JPA de inscrições de catequese. */
public interface InscricaoCatequeseJpaRepository extends JpaRepository<InscricaoCatequeseEntity, UUID> {
    List<InscricaoCatequeseEntity> findAllByOrderByDataInscricaoDesc();

    List<InscricaoCatequeseEntity> findByTurmaIdOrderByDataInscricaoAsc(UUID turmaId);

    List<InscricaoCatequeseEntity> findByCatequizandoFielIdOrderByDataInscricaoDesc(UUID catequizandoFielId);
}
