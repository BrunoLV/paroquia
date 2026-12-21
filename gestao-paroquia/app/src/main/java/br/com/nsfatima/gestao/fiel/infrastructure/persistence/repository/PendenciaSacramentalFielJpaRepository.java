package br.com.nsfatima.gestao.fiel.infrastructure.persistence.repository;

import br.com.nsfatima.gestao.fiel.infrastructure.persistence.entity.PendenciaSacramentalFielEntity;
import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PendenciaSacramentalFielJpaRepository extends JpaRepository<PendenciaSacramentalFielEntity, UUID> {

    Optional<PendenciaSacramentalFielEntity> findByFielIdAndSacramentoAndStatus(
            UUID fielId, String sacramento, String status);

    List<PendenciaSacramentalFielEntity> findByStatus(String status);

    List<PendenciaSacramentalFielEntity> findByStatusAndFielIdIn(String status, Collection<UUID> fielIds);
}
