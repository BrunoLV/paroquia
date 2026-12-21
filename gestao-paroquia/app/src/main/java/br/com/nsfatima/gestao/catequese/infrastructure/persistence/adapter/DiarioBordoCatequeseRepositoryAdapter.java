package br.com.nsfatima.gestao.catequese.infrastructure.persistence.adapter;

import br.com.nsfatima.gestao.catequese.domain.model.DiarioBordoCatequese;
import br.com.nsfatima.gestao.catequese.domain.model.DiarioBordoCatequese.PresencaEncontro;
import br.com.nsfatima.gestao.catequese.domain.port.DiarioBordoCatequeseRepository;
import br.com.nsfatima.gestao.catequese.infrastructure.persistence.entity.DiarioBordoCatequeseEntity;
import br.com.nsfatima.gestao.catequese.infrastructure.persistence.entity.PresencaEncontroEntity;
import br.com.nsfatima.gestao.catequese.infrastructure.persistence.repository.DiarioBordoCatequeseJpaRepository;
import br.com.nsfatima.gestao.catequese.infrastructure.persistence.repository.PresencaEncontroJpaRepository;
import br.com.nsfatima.gestao.catequese.infrastructure.persistence.support.CatequeseJsonHelper;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/** Adaptador JPA de {@link DiarioBordoCatequeseRepository}. */
@Component
public class DiarioBordoCatequeseRepositoryAdapter implements DiarioBordoCatequeseRepository {

    private final DiarioBordoCatequeseJpaRepository diarioRepo;
    private final PresencaEncontroJpaRepository presencaRepo;

    public DiarioBordoCatequeseRepositoryAdapter(
            DiarioBordoCatequeseJpaRepository diarioRepo,
            PresencaEncontroJpaRepository presencaRepo) {
        this.diarioRepo = diarioRepo;
        this.presencaRepo = presencaRepo;
    }

    @Override
    @Transactional
    public DiarioBordoCatequese salvar(DiarioBordoCatequese registro) {
        DiarioBordoCatequeseEntity entity = new DiarioBordoCatequeseEntity();
        entity.setId(registro.id());
        entity.setTurmaId(registro.turmaId());
        entity.setEncontroTurmaId(registro.encontroTurmaId());
        entity.setDataAtividade(registro.dataAtividade());
        entity.setTituloAtividade(registro.tituloAtividade());
        entity.setResumoAtividades(registro.resumoAtividades());
        entity.setMateriaisUtilizados(registro.materiaisUtilizados());
        entity.setEncaminhamentosProximoEncontro(registro.encaminhamentosProximoEncontro());
        entity.setObservacoesPastorais(registro.observacoesPastorais());
        entity.setConteudosTrabalhadosJson(CatequeseJsonHelper.paraJsonConteudos(registro.conteudosTrabalhados()));
        diarioRepo.save(entity);

        presencaRepo.deleteByDiarioBordoId(registro.id());
        presencaRepo.flush();
        for (PresencaEncontro p : registro.presencas()) {
            PresencaEncontroEntity pe = new PresencaEncontroEntity();
            pe.setId(p.id() != null ? p.id() : UUID.randomUUID());
            pe.setDiarioBordoId(registro.id());
            pe.setInscricaoId(p.inscricaoId());
            pe.setStatusPresenca(p.statusPresenca());
            presencaRepo.save(pe);
        }
        return buscarPorId(registro.id()).orElse(registro);
    }

    @Override
    public Optional<DiarioBordoCatequese> buscarPorId(UUID id) {
        return diarioRepo.findById(id).map(e -> montarRegistros(List.of(e)).getFirst());
    }

    @Override
    public List<DiarioBordoCatequese> listarPorTurma(UUID turmaId) {
        List<DiarioBordoCatequeseEntity> todos = diarioRepo.findByTurmaIdOrderByDataAtividadeDesc(turmaId);
        return todos.isEmpty() ? List.of() : montarRegistros(todos);
    }

    private List<DiarioBordoCatequese> montarRegistros(List<DiarioBordoCatequeseEntity> entidades) {
        List<UUID> ids = entidades.stream().map(DiarioBordoCatequeseEntity::getId).toList();
        Map<UUID, List<PresencaEncontro>> presencasPorDiario = presencaRepo.findByDiarioBordoIdIn(ids).stream()
                .collect(Collectors.groupingBy(
                        PresencaEncontroEntity::getDiarioBordoId,
                        Collectors.mapping(
                                p -> new PresencaEncontro(
                                        p.getId(), p.getDiarioBordoId(), p.getInscricaoId(), p.getStatusPresenca()),
                                Collectors.toList())));
        return entidades.stream()
                .map(e -> new DiarioBordoCatequese(
                        e.getId(), e.getTurmaId(), e.getEncontroTurmaId(), e.getDataAtividade(),
                        e.getTituloAtividade(), e.getResumoAtividades(), e.getMateriaisUtilizados(),
                        e.getEncaminhamentosProximoEncontro(), e.getObservacoesPastorais(),
                        CatequeseJsonHelper.deJsonConteudos(e.getConteudosTrabalhadosJson()),
                        presencasPorDiario.getOrDefault(e.getId(), List.of())))
                .toList();
    }
}
