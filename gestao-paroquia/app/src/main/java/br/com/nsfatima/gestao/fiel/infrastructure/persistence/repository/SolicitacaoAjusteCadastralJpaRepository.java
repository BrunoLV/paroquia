package br.com.nsfatima.gestao.fiel.infrastructure.persistence.repository;
import br.com.nsfatima.gestao.fiel.infrastructure.persistence.entity.SolicitacaoAjusteCadastralEntity;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
public interface SolicitacaoAjusteCadastralJpaRepository
        extends JpaRepository<SolicitacaoAjusteCadastralEntity, UUID> {

    List<SolicitacaoAjusteCadastralEntity> findByStatusOrderByCriadoEmUtcAsc(String status);

    List<SolicitacaoAjusteCadastralEntity> findByFielIdAndStatusOrderByCriadoEmUtcDesc(
            UUID fielId,
            String status);

    List<SolicitacaoAjusteCadastralEntity> findByFielIdOrderByCriadoEmUtcDesc(UUID fielId);

    @Modifying
    @Query("DELETE FROM SolicitacaoAjusteCadastralEntity s WHERE s.fielId = :fielId")
    int deleteByFielId(@Param("fielId") UUID fielId);
}
