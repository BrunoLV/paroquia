package br.com.nsfatima.gestao.catequese.infrastructure.persistence.repository;

import br.com.nsfatima.gestao.catequese.infrastructure.persistence.entity.TurmaCatequeseEntity;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

/** Repositório JPA de turmas de catequese. */
public interface TurmaCatequeseJpaRepository extends JpaRepository<TurmaCatequeseEntity, UUID> {
    boolean existsByCodigoIgnoreCase(String codigo);

    List<TurmaCatequeseEntity> findAllByOrderByDataInicioDescNomeAsc();
}
