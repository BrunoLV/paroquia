package br.com.nsfatima.gestao.dizimo.infrastructure.persistence.adapter;

import br.com.nsfatima.gestao.dizimo.domain.model.DizimistaId;
import br.com.nsfatima.gestao.dizimo.domain.model.SorteioDizimo;
import br.com.nsfatima.gestao.dizimo.domain.model.SorteioDizimoId;
import br.com.nsfatima.gestao.dizimo.domain.port.SorteioDizimoRepository;
import br.com.nsfatima.gestao.dizimo.infrastructure.persistence.entity.SorteioDizimoEntity;
import br.com.nsfatima.gestao.dizimo.infrastructure.persistence.repository.SorteioDizimoJpaRepository;
import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Collectors;
import org.springframework.stereotype.Component;

/** Adaptador JPA de {@link SorteioDizimoRepository}. */
@Component
public class SorteioDizimoRepositoryAdapter implements SorteioDizimoRepository {

    private final SorteioDizimoJpaRepository jpaRepository;

    public SorteioDizimoRepositoryAdapter(SorteioDizimoJpaRepository jpaRepository) {
        this.jpaRepository = jpaRepository;
    }

    @Override
    public SorteioDizimo salvar(SorteioDizimo sorteio) {
        return jpaRepository.save(SorteioDizimoEntity.deDominio(sorteio)).paraDominio();
    }

    @Override
    public Optional<SorteioDizimo> buscarPorId(SorteioDizimoId id) {
        return jpaRepository.findById(id.value()).map(SorteioDizimoEntity::paraDominio);
    }

    @Override
    public List<SorteioDizimo> listarTodos() {
        return jpaRepository.findAllByOrderByRealizadoEmUtcDesc().stream()
                .map(SorteioDizimoEntity::paraDominio)
                .toList();
    }

    @Override
    public List<SorteioDizimo> listarPorGanhador(DizimistaId ganhadorId) {
        return jpaRepository.findByDizimistaGanhadorIdOrderByRealizadoEmUtcDesc(ganhadorId.value()).stream()
                .map(SorteioDizimoEntity::paraDominio)
                .toList();
    }

    @Override
    public Set<DizimistaId> listarGanhadoresDesde(Instant desde) {
        return jpaRepository.findByRealizadoEmUtcGreaterThanEqual(desde).stream()
                .map(SorteioDizimoEntity::paraDominio)
                .map(SorteioDizimo::getDizimistaGanhadorId)
                .collect(Collectors.toSet());
    }
}
