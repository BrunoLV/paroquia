package br.com.nsfatima.gestao.catequese.infrastructure.persistence.adapter;

import br.com.nsfatima.gestao.catequese.domain.model.AgendamentoCelebracaoCatequese;
import br.com.nsfatima.gestao.catequese.domain.model.AgendamentoCelebracaoCatequese.ParticipanteCelebracao;
import br.com.nsfatima.gestao.catequese.domain.port.CelebracaoCatequeseRepository;
import br.com.nsfatima.gestao.catequese.infrastructure.persistence.entity.AgendamentoCelebracaoCatequeseEntity;
import br.com.nsfatima.gestao.catequese.infrastructure.persistence.entity.ParticipanteCelebracaoCatequeseEntity;
import br.com.nsfatima.gestao.catequese.infrastructure.persistence.repository.AgendamentoCelebracaoCatequeseJpaRepository;
import br.com.nsfatima.gestao.catequese.infrastructure.persistence.repository.ParticipanteCelebracaoCatequeseJpaRepository;
import br.com.nsfatima.gestao.catequese.infrastructure.persistence.support.CatequeseJsonHelper;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/** Adaptador JPA de {@link CelebracaoCatequeseRepository}. */
@Component
public class CelebracaoCatequeseRepositoryAdapter implements CelebracaoCatequeseRepository {

    private final AgendamentoCelebracaoCatequeseJpaRepository celebracaoRepo;
    private final ParticipanteCelebracaoCatequeseJpaRepository participanteRepo;

    public CelebracaoCatequeseRepositoryAdapter(
            AgendamentoCelebracaoCatequeseJpaRepository celebracaoRepo,
            ParticipanteCelebracaoCatequeseJpaRepository participanteRepo) {
        this.celebracaoRepo = celebracaoRepo;
        this.participanteRepo = participanteRepo;
    }

    @Override
    @Transactional
    public AgendamentoCelebracaoCatequese salvar(AgendamentoCelebracaoCatequese c) {
        AgendamentoCelebracaoCatequeseEntity e = new AgendamentoCelebracaoCatequeseEntity();
        e.setId(c.id());
        e.setTurmaId(c.turmaId());
        e.setTipoCelebracao(c.tipoCelebracao());
        e.setTitulo(c.titulo());
        e.setDataHoraInicioUtc(c.dataHoraInicioUtc());
        e.setDataHoraFimUtc(c.dataHoraFimUtc());
        e.setUnidadeTerritorialId(c.unidadeTerritorialId());
        e.setLocalId(c.localId());
        e.setAtivoIdsJson(CatequeseJsonHelper.paraJsonUuids(c.ativoIds()));
        e.setMinistroClerigoId(c.ministroClerigoId());
        e.setEventoCalendarioId(c.eventoCalendarioId());
        e.setObservacoesLiturgicas(c.observacoesLiturgicas());
        e.setStatus(c.status());
        celebracaoRepo.save(e);

        participanteRepo.deleteByAgendamentoId(c.id());
        participanteRepo.flush();
        for (ParticipanteCelebracao p : c.participantes()) {
            ParticipanteCelebracaoCatequeseEntity pe = new ParticipanteCelebracaoCatequeseEntity();
            pe.setId(p.id() != null ? p.id() : UUID.randomUUID());
            pe.setAgendamentoId(c.id());
            pe.setInscricaoId(p.inscricaoId());
            pe.setPadrinhoNome(p.padrinhoNome());
            pe.setPadrinhoConfirmado(p.padrinhoConfirmado());
            pe.setPresenteNaCelebracao(p.presenteNaCelebracao());
            pe.setAssentoSacramentalId(p.assentoSacramentalId());
            participanteRepo.save(pe);
        }
        return buscarPorId(c.id()).orElse(c);
    }

    @Override
    public Optional<AgendamentoCelebracaoCatequese> buscarPorId(UUID id) {
        return celebracaoRepo.findById(id).map(e -> montarCelebracoes(List.of(e)).getFirst());
    }

    @Override
    public List<AgendamentoCelebracaoCatequese> listarTodas() {
        List<AgendamentoCelebracaoCatequeseEntity> todas = celebracaoRepo.findAllByOrderByDataHoraInicioUtcDesc();
        return todas.isEmpty() ? List.of() : montarCelebracoes(todas);
    }

    @Override
    public List<AgendamentoCelebracaoCatequese> listarPorTurma(UUID turmaId) {
        List<AgendamentoCelebracaoCatequeseEntity> todas =
                celebracaoRepo.findByTurmaIdOrderByDataHoraInicioUtcAsc(turmaId);
        return todas.isEmpty() ? List.of() : montarCelebracoes(todas);
    }

    private List<AgendamentoCelebracaoCatequese> montarCelebracoes(
            List<AgendamentoCelebracaoCatequeseEntity> entidades) {
        List<UUID> ids = entidades.stream().map(AgendamentoCelebracaoCatequeseEntity::getId).toList();
        Map<UUID, List<ParticipanteCelebracao>> partsPorAgendamento =
                participanteRepo.findByAgendamentoIdIn(ids).stream()
                        .collect(Collectors.groupingBy(
                                ParticipanteCelebracaoCatequeseEntity::getAgendamentoId,
                                Collectors.mapping(
                                        p -> new ParticipanteCelebracao(
                                                p.getId(), p.getAgendamentoId(), p.getInscricaoId(),
                                                p.getPadrinhoNome(), p.isPadrinhoConfirmado(),
                                                p.isPresenteNaCelebracao(), p.getAssentoSacramentalId()),
                                        Collectors.toList())));
        return entidades.stream()
                .map(e -> new AgendamentoCelebracaoCatequese(
                        e.getId(), e.getTurmaId(), e.getTipoCelebracao(), e.getTitulo(),
                        e.getDataHoraInicioUtc(), e.getDataHoraFimUtc(), e.getUnidadeTerritorialId(),
                        e.getLocalId(), CatequeseJsonHelper.deJsonUuids(e.getAtivoIdsJson()),
                        e.getMinistroClerigoId(), e.getEventoCalendarioId(), e.getObservacoesLiturgicas(),
                        e.getStatus(), partsPorAgendamento.getOrDefault(e.getId(), List.of())))
                .toList();
    }
}
