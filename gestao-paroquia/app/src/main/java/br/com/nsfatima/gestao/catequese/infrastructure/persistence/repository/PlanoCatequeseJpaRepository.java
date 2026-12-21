package br.com.nsfatima.gestao.catequese.infrastructure.persistence.repository;

import br.com.nsfatima.gestao.catequese.infrastructure.persistence.entity.PlanoCatequeseEntity;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

/** Repositório JPA de planos de catequese. */
public interface PlanoCatequeseJpaRepository extends JpaRepository<PlanoCatequeseEntity, UUID> {
    List<PlanoCatequeseEntity> findAllByOrderByAnoReferenciaDescTituloAsc();
}
