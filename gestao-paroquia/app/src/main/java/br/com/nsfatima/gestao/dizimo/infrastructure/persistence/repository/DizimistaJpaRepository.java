package br.com.nsfatima.gestao.dizimo.infrastructure.persistence.repository;

import br.com.nsfatima.gestao.dizimo.domain.type.StatusDizimista;
import br.com.nsfatima.gestao.dizimo.infrastructure.persistence.entity.DizimistaEntity;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

/** Repositório Spring Data JPA de {@link DizimistaEntity}. */
@Repository
public interface DizimistaJpaRepository extends JpaRepository<DizimistaEntity, UUID> {

    Optional<DizimistaEntity> findByFielId(UUID fielId);

    List<DizimistaEntity> findByStatus(StatusDizimista status);

    boolean existsByFielId(UUID fielId);

    boolean existsByCodigoDizimista(String codigoDizimista);
}
