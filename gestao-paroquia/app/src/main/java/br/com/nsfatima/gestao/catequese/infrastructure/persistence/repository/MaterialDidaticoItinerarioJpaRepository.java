package br.com.nsfatima.gestao.catequese.infrastructure.persistence.repository;

import br.com.nsfatima.gestao.catequese.infrastructure.persistence.entity.MaterialDidaticoItinerarioEntity;
import java.util.Collection;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

/** Repositório JPA de materiais impressos/subsídios do itinerário. */
public interface MaterialDidaticoItinerarioJpaRepository
        extends JpaRepository<MaterialDidaticoItinerarioEntity, UUID> {
    List<MaterialDidaticoItinerarioEntity> findByItinerarioIdOrderByTituloAsc(UUID itinerarioId);

    List<MaterialDidaticoItinerarioEntity> findByItinerarioIdInOrderByTituloAsc(Collection<UUID> itinerarioIds);

    void deleteByItinerarioId(UUID itinerarioId);
}
