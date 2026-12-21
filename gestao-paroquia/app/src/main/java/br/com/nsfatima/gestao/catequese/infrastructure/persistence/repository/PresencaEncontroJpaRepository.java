package br.com.nsfatima.gestao.catequese.infrastructure.persistence.repository;

import br.com.nsfatima.gestao.catequese.infrastructure.persistence.entity.PresencaEncontroEntity;
import java.util.Collection;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

/** Repositório JPA de chamadas de presença por diário de bordo. */
public interface PresencaEncontroJpaRepository extends JpaRepository<PresencaEncontroEntity, UUID> {
    List<PresencaEncontroEntity> findByDiarioBordoId(UUID diarioBordoId);

    List<PresencaEncontroEntity> findByDiarioBordoIdIn(Collection<UUID> diarioBordoIds);

    void deleteByDiarioBordoId(UUID diarioBordoId);
}
