package br.com.nsfatima.gestao.catequese.infrastructure.persistence.repository;

import br.com.nsfatima.gestao.catequese.infrastructure.persistence.entity.MinistroCatequistaEntity;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

/** Repositório JPA de ministros catequistas instituídos. */
public interface MinistroCatequistaJpaRepository extends JpaRepository<MinistroCatequistaEntity, UUID> {
    Optional<MinistroCatequistaEntity> findByFielId(UUID fielId);

    List<MinistroCatequistaEntity> findAllByOrderByDataInstituicaoDesc();
}
