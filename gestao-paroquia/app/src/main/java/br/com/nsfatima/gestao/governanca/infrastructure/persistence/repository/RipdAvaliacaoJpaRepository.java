package br.com.nsfatima.gestao.governanca.infrastructure.persistence.repository;

import br.com.nsfatima.gestao.governanca.infrastructure.persistence.entity.RipdAvaliacaoEntity;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

/** Repositório JPA das avaliações RIPD (Art. 38 LGPD). */
public interface RipdAvaliacaoJpaRepository extends JpaRepository<RipdAvaliacaoEntity, UUID> {
    List<RipdAvaliacaoEntity> findAllByOrderByCodigoAsc();
}
