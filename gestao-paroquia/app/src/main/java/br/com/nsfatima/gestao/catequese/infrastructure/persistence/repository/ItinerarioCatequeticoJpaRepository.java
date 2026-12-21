package br.com.nsfatima.gestao.catequese.infrastructure.persistence.repository;

import br.com.nsfatima.gestao.catequese.infrastructure.persistence.entity.ItinerarioCatequeticoEntity;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

/** Repositório JPA de itinerários catequéticos. */
public interface ItinerarioCatequeticoJpaRepository extends JpaRepository<ItinerarioCatequeticoEntity, UUID> {
    boolean existsByCodigoIgnoreCase(String codigo);

    List<ItinerarioCatequeticoEntity> findAllByOrderByNomeAsc();
}
