package br.com.nsfatima.gestao.catequese.infrastructure.persistence.repository;

import br.com.nsfatima.gestao.catequese.infrastructure.persistence.entity.EncontroConteudoEntity;
import java.util.Collection;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

/** Repositório JPA de conteúdos planejados por etapa. */
public interface EncontroConteudoJpaRepository extends JpaRepository<EncontroConteudoEntity, UUID> {
    List<EncontroConteudoEntity> findByEtapaIdInOrderByOrdemAsc(Collection<UUID> etapaIds);

    void deleteByEtapaIdIn(Collection<UUID> etapaIds);
}
