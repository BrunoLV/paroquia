package br.com.nsfatima.gestao.dizimo.infrastructure.persistence.repository;

import br.com.nsfatima.gestao.dizimo.infrastructure.persistence.entity.DevolucaoDizimoEntity;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

/** Repositório Spring Data JPA de {@link DevolucaoDizimoEntity}. */
@Repository
public interface DevolucaoDizimoJpaRepository extends JpaRepository<DevolucaoDizimoEntity, UUID> {

    List<DevolucaoDizimoEntity> findByDizimistaIdOrderByDataDevolucaoDesc(UUID dizimistaId);

    List<DevolucaoDizimoEntity> findByCompetenciaBetweenOrderByDataDevolucaoDesc(String inicio, String fim);

    List<DevolucaoDizimoEntity> findByCompetenciaOrderByDataDevolucaoDesc(String competencia);

    long countByCompetenciaStartingWith(String prefixoAno);
}
