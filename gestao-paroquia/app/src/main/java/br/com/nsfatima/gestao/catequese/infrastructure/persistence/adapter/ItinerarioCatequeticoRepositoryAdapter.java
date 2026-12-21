package br.com.nsfatima.gestao.catequese.infrastructure.persistence.adapter;

import br.com.nsfatima.gestao.catequese.domain.model.ItinerarioCatequetico;
import br.com.nsfatima.gestao.catequese.domain.model.ItinerarioCatequetico.EncontroConteudo;
import br.com.nsfatima.gestao.catequese.domain.model.ItinerarioCatequetico.EtapaItinerario;
import br.com.nsfatima.gestao.catequese.domain.model.ItinerarioCatequetico.MaterialDidaticoItinerario;
import br.com.nsfatima.gestao.catequese.domain.port.ItinerarioCatequeticoRepository;
import br.com.nsfatima.gestao.catequese.infrastructure.persistence.entity.EncontroConteudoEntity;
import br.com.nsfatima.gestao.catequese.infrastructure.persistence.entity.EtapaItinerarioEntity;
import br.com.nsfatima.gestao.catequese.infrastructure.persistence.entity.ItinerarioCatequeticoEntity;
import br.com.nsfatima.gestao.catequese.infrastructure.persistence.entity.MaterialDidaticoItinerarioEntity;
import br.com.nsfatima.gestao.catequese.infrastructure.persistence.repository.EncontroConteudoJpaRepository;
import br.com.nsfatima.gestao.catequese.infrastructure.persistence.repository.EtapaItinerarioJpaRepository;
import br.com.nsfatima.gestao.catequese.infrastructure.persistence.repository.ItinerarioCatequeticoJpaRepository;
import br.com.nsfatima.gestao.catequese.infrastructure.persistence.repository.MaterialDidaticoItinerarioJpaRepository;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/** Adaptador JPA de {@link ItinerarioCatequeticoRepository} com carregamento em lote. */
@Component
public class ItinerarioCatequeticoRepositoryAdapter implements ItinerarioCatequeticoRepository {

    private final ItinerarioCatequeticoJpaRepository itinerarioRepo;
    private final EtapaItinerarioJpaRepository etapaRepo;
    private final EncontroConteudoJpaRepository conteudoRepo;
    private final MaterialDidaticoItinerarioJpaRepository materialRepo;

    public ItinerarioCatequeticoRepositoryAdapter(
            ItinerarioCatequeticoJpaRepository itinerarioRepo,
            EtapaItinerarioJpaRepository etapaRepo,
            EncontroConteudoJpaRepository conteudoRepo,
            MaterialDidaticoItinerarioJpaRepository materialRepo) {
        this.itinerarioRepo = itinerarioRepo;
        this.etapaRepo = etapaRepo;
        this.conteudoRepo = conteudoRepo;
        this.materialRepo = materialRepo;
    }

    @Override
    @Transactional
    public ItinerarioCatequetico salvar(ItinerarioCatequetico itinerario) {
        ItinerarioCatequeticoEntity entity = new ItinerarioCatequeticoEntity();
        entity.setId(itinerario.id());
        entity.setCodigo(itinerario.codigo());
        entity.setNome(itinerario.nome());
        entity.setModalidade(itinerario.modalidade());
        entity.setModeloItinerario(itinerario.modeloItinerario());
        entity.setDescricao(itinerario.descricao());
        entity.setAtivo(itinerario.ativo());
        itinerarioRepo.save(entity);

        List<EtapaItinerarioEntity> etapasAntigas = etapaRepo.findByItinerarioIdOrderByOrdemAsc(itinerario.id());
        if (!etapasAntigas.isEmpty()) {
            List<UUID> idsAntigos = etapasAntigas.stream().map(EtapaItinerarioEntity::getId).toList();
            conteudoRepo.deleteByEtapaIdIn(idsAntigos);
        }
        materialRepo.deleteByItinerarioId(itinerario.id());
        etapaRepo.deleteByItinerarioId(itinerario.id());
        etapaRepo.flush();

        for (EtapaItinerario etapa : itinerario.etapas()) {
            EtapaItinerarioEntity etapaEntity = paraEtapaEntity(itinerario.id(), etapa);
            etapaRepo.save(etapaEntity);
            for (EncontroConteudo conteudo : etapa.conteudos()) {
                conteudoRepo.save(paraConteudoEntity(etapaEntity.getId(), conteudo));
            }
        }
        for (MaterialDidaticoItinerario material : itinerario.materiais()) {
            materialRepo.save(paraMaterialEntity(itinerario.id(), material));
        }
        return buscarPorId(itinerario.id()).orElse(itinerario);
    }

    @Override
    public Optional<ItinerarioCatequetico> buscarPorId(UUID id) {
        return itinerarioRepo.findById(id).map(e -> montarAgregados(List.of(e)).getFirst());
    }

    @Override
    public List<ItinerarioCatequetico> listarTodos() {
        List<ItinerarioCatequeticoEntity> todos = itinerarioRepo.findAllByOrderByNomeAsc();
        return todos.isEmpty() ? List.of() : montarAgregados(todos);
    }

    @Override
    public boolean existePorCodigo(String codigo) {
        return itinerarioRepo.existsByCodigoIgnoreCase(codigo);
    }

    private List<ItinerarioCatequetico> montarAgregados(List<ItinerarioCatequeticoEntity> entidades) {
        List<UUID> ids = entidades.stream().map(ItinerarioCatequeticoEntity::getId).toList();
        List<EtapaItinerarioEntity> etapas = etapaRepo.findByItinerarioIdInOrderByOrdemAsc(ids);
        List<UUID> etapaIds = etapas.stream().map(EtapaItinerarioEntity::getId).toList();

        Map<UUID, List<EncontroConteudo>> conteudosPorEtapa = etapaIds.isEmpty()
                ? Map.of()
                : conteudoRepo.findByEtapaIdInOrderByOrdemAsc(etapaIds).stream()
                        .collect(Collectors.groupingBy(
                                EncontroConteudoEntity::getEtapaId,
                                Collectors.mapping(ItinerarioCatequeticoRepositoryAdapter::paraConteudo,
                                        Collectors.toList())));

        Map<UUID, List<EtapaItinerario>> etapasPorItinerario = etapas.stream()
                .collect(Collectors.groupingBy(
                        EtapaItinerarioEntity::getItinerarioId,
                        Collectors.mapping(
                                e -> paraEtapa(e, conteudosPorEtapa.getOrDefault(e.getId(), List.of())),
                                Collectors.toList())));

        Map<UUID, List<MaterialDidaticoItinerario>> materiaisPorItinerario =
                materialRepo.findByItinerarioIdInOrderByTituloAsc(ids).stream()
                        .collect(Collectors.groupingBy(
                                MaterialDidaticoItinerarioEntity::getItinerarioId,
                                Collectors.mapping(ItinerarioCatequeticoRepositoryAdapter::paraMaterial,
                                        Collectors.toList())));

        return entidades.stream()
                .map(e -> new ItinerarioCatequetico(
                        e.getId(), e.getCodigo(), e.getNome(), e.getModalidade(), e.getModeloItinerario(),
                        e.getDescricao(), e.isAtivo(),
                        etapasPorItinerario.getOrDefault(e.getId(), List.of()),
                        materiaisPorItinerario.getOrDefault(e.getId(), List.of())))
                .toList();
    }

    private static EtapaItinerarioEntity paraEtapaEntity(UUID itinerarioId, EtapaItinerario e) {
        EtapaItinerarioEntity entity = new EtapaItinerarioEntity();
        entity.setId(e.id() != null ? e.id() : UUID.randomUUID());
        entity.setItinerarioId(itinerarioId);
        entity.setOrdem(e.ordem());
        entity.setNome(e.nome());
        entity.setTempoCatecumenal(e.tempoCatecumenal());
        entity.setSacramentosAlvo(e.sacramentosAlvo());
        entity.setDescricao(e.descricao());
        return entity;
    }

    private static EncontroConteudoEntity paraConteudoEntity(UUID etapaId, EncontroConteudo c) {
        EncontroConteudoEntity entity = new EncontroConteudoEntity();
        entity.setId(c.id() != null ? c.id() : UUID.randomUUID());
        entity.setEtapaId(etapaId);
        entity.setOrdem(c.ordem());
        entity.setTema(c.tema());
        entity.setTempoCatecumenal(c.tempoCatecumenal());
        entity.setTarefaCatequese(c.tarefaCatequese());
        entity.setReferenciaBiblica(c.referenciaBiblica());
        entity.setObjetivoPastoral(c.objetivoPastoral());
        entity.setAtividadeFamilia(c.atividadeFamilia());
        entity.setRitoSugerido(c.ritoSugerido());
        return entity;
    }

    private static MaterialDidaticoItinerarioEntity paraMaterialEntity(
            UUID itinerarioId, MaterialDidaticoItinerario m) {
        MaterialDidaticoItinerarioEntity entity = new MaterialDidaticoItinerarioEntity();
        entity.setId(m.id() != null ? m.id() : UUID.randomUUID());
        entity.setItinerarioId(itinerarioId);
        entity.setEtapaId(m.etapaId());
        entity.setTitulo(m.titulo());
        entity.setEditora(m.editora());
        entity.setAutorOrganizador(m.autorOrganizador());
        entity.setEdicaoIsbn(m.edicaoIsbn());
        entity.setTipoMaterial(m.tipoMaterial());
        entity.setObservacao(m.observacao());
        return entity;
    }

    private static EtapaItinerario paraEtapa(EtapaItinerarioEntity e, List<EncontroConteudo> conteudos) {
        return new EtapaItinerario(
                e.getId(), e.getItinerarioId(), e.getOrdem(), e.getNome(), e.getTempoCatecumenal(),
                e.getSacramentosAlvo(), e.getDescricao(), conteudos);
    }

    private static EncontroConteudo paraConteudo(EncontroConteudoEntity c) {
        return new EncontroConteudo(
                c.getId(), c.getEtapaId(), c.getOrdem(), c.getTema(), c.getTempoCatecumenal(),
                c.getTarefaCatequese(), c.getReferenciaBiblica(), c.getObjetivoPastoral(),
                c.getAtividadeFamilia(), c.getRitoSugerido());
    }

    private static MaterialDidaticoItinerario paraMaterial(MaterialDidaticoItinerarioEntity m) {
        return new MaterialDidaticoItinerario(
                m.getId(), m.getItinerarioId(), m.getEtapaId(), m.getTitulo(), m.getEditora(),
                m.getAutorOrganizador(), m.getEdicaoIsbn(), m.getTipoMaterial(), m.getObservacao());
    }
}
