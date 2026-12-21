package br.com.nsfatima.gestao.catequese.infrastructure.persistence.repository;

import br.com.nsfatima.gestao.catequese.infrastructure.persistence.entity.EtapaItinerarioEntity;
import java.util.Collection;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

/** Repositório JPA de etapas de itinerário. */
public interface EtapaItinerarioJpaRepository extends JpaRepository<EtapaItinerarioEntity, UUID> {
    List<EtapaItinerarioEntity> findByItinerarioIdOrderByOrdemAsc(UUID itinerarioId);

    List<EtapaItinerarioEntity> findByItinerarioIdInOrderByOrdemAsc(Collection<UUID> itinerarioIds);

    void deleteByItinerarioId(UUID itinerarioId);
}
