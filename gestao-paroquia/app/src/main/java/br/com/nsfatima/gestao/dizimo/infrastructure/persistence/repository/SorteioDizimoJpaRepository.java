package br.com.nsfatima.gestao.dizimo.infrastructure.persistence.repository;

import br.com.nsfatima.gestao.dizimo.infrastructure.persistence.entity.SorteioDizimoEntity;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

/** Repositório Spring Data JPA de {@link SorteioDizimoEntity}. */
@Repository
public interface SorteioDizimoJpaRepository extends JpaRepository<SorteioDizimoEntity, UUID> {

    List<SorteioDizimoEntity> findAllByOrderByRealizadoEmUtcDesc();

    List<SorteioDizimoEntity> findByDizimistaGanhadorIdOrderByRealizadoEmUtcDesc(UUID dizimistaGanhadorId);

    List<SorteioDizimoEntity> findByRealizadoEmUtcGreaterThanEqual(Instant desde);
}
