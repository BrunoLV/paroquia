package br.com.nsfatima.gestao.catequese.infrastructure.persistence.repository;

import br.com.nsfatima.gestao.catequese.infrastructure.persistence.entity.AgendamentoCelebracaoCatequeseEntity;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

/** Repositório JPA de agendamentos de celebrações e ritos catecumenais. */
public interface AgendamentoCelebracaoCatequeseJpaRepository
        extends JpaRepository<AgendamentoCelebracaoCatequeseEntity, UUID> {
    List<AgendamentoCelebracaoCatequeseEntity> findAllByOrderByDataHoraInicioUtcDesc();

    List<AgendamentoCelebracaoCatequeseEntity> findByTurmaIdOrderByDataHoraInicioUtcAsc(UUID turmaId);
}
