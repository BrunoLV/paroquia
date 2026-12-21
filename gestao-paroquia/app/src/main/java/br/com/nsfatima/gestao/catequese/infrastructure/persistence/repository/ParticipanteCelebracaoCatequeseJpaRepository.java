package br.com.nsfatima.gestao.catequese.infrastructure.persistence.repository;

import br.com.nsfatima.gestao.catequese.infrastructure.persistence.entity.ParticipanteCelebracaoCatequeseEntity;
import java.util.Collection;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

/** Repositório JPA de participantes de celebrações de catequese. */
public interface ParticipanteCelebracaoCatequeseJpaRepository
        extends JpaRepository<ParticipanteCelebracaoCatequeseEntity, UUID> {
    List<ParticipanteCelebracaoCatequeseEntity> findByAgendamentoId(UUID agendamentoId);

    List<ParticipanteCelebracaoCatequeseEntity> findByAgendamentoIdIn(Collection<UUID> agendamentoIds);

    void deleteByAgendamentoId(UUID agendamentoId);
}
