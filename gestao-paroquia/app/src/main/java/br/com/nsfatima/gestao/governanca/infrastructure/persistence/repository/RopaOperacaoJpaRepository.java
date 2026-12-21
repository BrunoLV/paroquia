package br.com.nsfatima.gestao.governanca.infrastructure.persistence.repository;

import br.com.nsfatima.gestao.governanca.infrastructure.persistence.entity.RopaOperacaoEntity;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

/** Repositório JPA das operações ROPA (Art. 37 LGPD). */
public interface RopaOperacaoJpaRepository extends JpaRepository<RopaOperacaoEntity, UUID> {
    List<RopaOperacaoEntity> findAllByOrderByCodigoAsc();
}
