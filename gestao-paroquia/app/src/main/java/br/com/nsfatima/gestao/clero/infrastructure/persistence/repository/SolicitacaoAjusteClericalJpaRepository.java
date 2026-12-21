package br.com.nsfatima.gestao.clero.infrastructure.persistence.repository;

import br.com.nsfatima.gestao.clero.infrastructure.persistence.entity.SolicitacaoAjusteClericalEntity;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

/** Consultas segregadas da fila de moderação clerical. */
public interface SolicitacaoAjusteClericalJpaRepository extends JpaRepository<SolicitacaoAjusteClericalEntity, UUID> {
    List<SolicitacaoAjusteClericalEntity> findByStatusOrderByCriadoEmUtcAsc(String status);
    List<SolicitacaoAjusteClericalEntity> findByClerigoIdOrderByCriadoEmUtcDesc(UUID clerigoId);

    @Modifying
    @Query("DELETE FROM SolicitacaoAjusteClericalEntity s WHERE s.clerigoId = :clerigoId")
    int deleteByClerigoId(@Param("clerigoId") UUID clerigoId);
}
