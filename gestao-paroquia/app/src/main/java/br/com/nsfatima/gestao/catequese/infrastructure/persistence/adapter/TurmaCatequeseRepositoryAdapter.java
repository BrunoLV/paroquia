package br.com.nsfatima.gestao.catequese.infrastructure.persistence.adapter;

import br.com.nsfatima.gestao.catequese.domain.model.TurmaCatequese;
import br.com.nsfatima.gestao.catequese.domain.model.TurmaCatequese.CatequistaAlocado;
import br.com.nsfatima.gestao.catequese.domain.port.TurmaCatequeseRepository;
import br.com.nsfatima.gestao.catequese.infrastructure.persistence.entity.TurmaCatequeseEntity;
import br.com.nsfatima.gestao.catequese.infrastructure.persistence.entity.TurmaCatequistaEntity;
import br.com.nsfatima.gestao.catequese.infrastructure.persistence.repository.TurmaCatequeseJpaRepository;
import br.com.nsfatima.gestao.catequese.infrastructure.persistence.repository.TurmaCatequistaJpaRepository;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/** Adaptador JPA de {@link TurmaCatequeseRepository}. */
@Component
public class TurmaCatequeseRepositoryAdapter implements TurmaCatequeseRepository {

    private final TurmaCatequeseJpaRepository turmaRepo;
    private final TurmaCatequistaJpaRepository catequistaRepo;

    public TurmaCatequeseRepositoryAdapter(
            TurmaCatequeseJpaRepository turmaRepo,
            TurmaCatequistaJpaRepository catequistaRepo) {
        this.turmaRepo = turmaRepo;
        this.catequistaRepo = catequistaRepo;
    }

    @Override
    @Transactional
    public TurmaCatequese salvar(TurmaCatequese turma) {
        TurmaCatequeseEntity entity = new TurmaCatequeseEntity();
        entity.setId(turma.id());
        entity.setPlanoCatequeseId(turma.planoCatequeseId());
        entity.setItinerarioId(turma.itinerarioId());
        entity.setEtapaItinerarioId(turma.etapaItinerarioId());
        entity.setUnidadeTerritorialId(turma.unidadeTerritorialId());
        entity.setOrganizacaoId(turma.organizacaoId());
        entity.setLocalId(turma.localId());
        entity.setCodigo(turma.codigo());
        entity.setNome(turma.nome());
        entity.setModalidade(turma.modalidade());
        entity.setModeloItinerario(turma.modeloItinerario());
        entity.setDiaSemana(turma.diaSemana());
        entity.setHorarioInicio(turma.horarioInicio());
        entity.setHorarioFim(turma.horarioFim());
        entity.setDataInicio(turma.dataInicio());
        entity.setDataFimPrevista(turma.dataFimPrevista());
        entity.setCapacidadeVagas(turma.capacidadeVagas());
        entity.setStatus(turma.status());
        turmaRepo.save(entity);

        catequistaRepo.deleteByTurmaId(turma.id());
        catequistaRepo.flush();
        for (CatequistaAlocado cat : turma.catequistas()) {
            TurmaCatequistaEntity catEntity = new TurmaCatequistaEntity();
            catEntity.setId(cat.id() != null ? cat.id() : UUID.randomUUID());
            catEntity.setTurmaId(turma.id());
            catEntity.setFielId(cat.fielId());
            catEntity.setQualificacao(cat.qualificacao());
            catEntity.setPapelNaTurma(cat.papelNaTurma() == null || cat.papelNaTurma().isBlank()
                    ? "CATEQUISTA"
                    : cat.papelNaTurma().trim());
            catequistaRepo.save(catEntity);
        }
        return buscarPorId(turma.id()).orElse(turma);
    }

    @Override
    public Optional<TurmaCatequese> buscarPorId(UUID id) {
        return turmaRepo.findById(id).map(e -> montarTurmas(List.of(e)).getFirst());
    }

    @Override
    public List<TurmaCatequese> listarTodas() {
        List<TurmaCatequeseEntity> todas = turmaRepo.findAllByOrderByDataInicioDescNomeAsc();
        return todas.isEmpty() ? List.of() : montarTurmas(todas);
    }

    @Override
    public Set<UUID> listarTurmaIdsPorCatequistaFielId(UUID fielId) {
        if (fielId == null) {
            return Set.of();
        }
        return catequistaRepo.findByFielId(fielId).stream()
                .map(TurmaCatequistaEntity::getTurmaId)
                .collect(Collectors.toSet());
    }

    @Override
    public boolean existePorCodigo(String codigo) {
        return turmaRepo.existsByCodigoIgnoreCase(codigo);
    }

    private List<TurmaCatequese> montarTurmas(List<TurmaCatequeseEntity> entidades) {
        List<UUID> ids = entidades.stream().map(TurmaCatequeseEntity::getId).toList();
        Map<UUID, List<CatequistaAlocado>> catsPorTurma = catequistaRepo.findByTurmaIdIn(ids).stream()
                .collect(Collectors.groupingBy(
                        TurmaCatequistaEntity::getTurmaId,
                        Collectors.mapping(
                                c -> new CatequistaAlocado(
                                        c.getId(), c.getTurmaId(), c.getFielId(),
                                        c.getQualificacao(), c.getPapelNaTurma()),
                                Collectors.toList())));
        return entidades.stream()
                .map(e -> new TurmaCatequese(
                        e.getId(), e.getPlanoCatequeseId(), e.getItinerarioId(), e.getEtapaItinerarioId(),
                        e.getUnidadeTerritorialId(), e.getOrganizacaoId(), e.getLocalId(), e.getCodigo(),
                        e.getNome(), e.getModalidade(), e.getModeloItinerario(), e.getDiaSemana(),
                        e.getHorarioInicio(), e.getHorarioFim(), e.getDataInicio(), e.getDataFimPrevista(),
                        e.getCapacidadeVagas(), e.getStatus(),
                        catsPorTurma.getOrDefault(e.getId(), List.of())))
                .toList();
    }
}
