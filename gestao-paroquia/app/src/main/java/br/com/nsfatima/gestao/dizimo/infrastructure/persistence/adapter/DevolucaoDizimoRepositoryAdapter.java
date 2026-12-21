package br.com.nsfatima.gestao.dizimo.infrastructure.persistence.adapter;

import br.com.nsfatima.gestao.dizimo.domain.model.DevolucaoDizimo;
import br.com.nsfatima.gestao.dizimo.domain.model.DevolucaoDizimoId;
import br.com.nsfatima.gestao.dizimo.domain.model.DizimistaId;
import br.com.nsfatima.gestao.dizimo.domain.port.DevolucaoDizimoRepository;
import br.com.nsfatima.gestao.dizimo.infrastructure.persistence.entity.DevolucaoDizimoEntity;
import br.com.nsfatima.gestao.dizimo.infrastructure.persistence.repository.DevolucaoDizimoJpaRepository;
import java.time.YearMonth;
import java.util.List;
import java.util.Optional;
import org.springframework.stereotype.Component;

/** Adaptador JPA de {@link DevolucaoDizimoRepository}. */
@Component
public class DevolucaoDizimoRepositoryAdapter implements DevolucaoDizimoRepository {

    private final DevolucaoDizimoJpaRepository jpaRepository;

    public DevolucaoDizimoRepositoryAdapter(DevolucaoDizimoJpaRepository jpaRepository) {
        this.jpaRepository = jpaRepository;
    }

    @Override
    public DevolucaoDizimo salvar(DevolucaoDizimo devolucao) {
        return jpaRepository.save(DevolucaoDizimoEntity.deDominio(devolucao)).paraDominio();
    }

    @Override
    public Optional<DevolucaoDizimo> buscarPorId(DevolucaoDizimoId id) {
        return jpaRepository.findById(id.value()).map(DevolucaoDizimoEntity::paraDominio);
    }

    @Override
    public List<DevolucaoDizimo> listarPorDizimista(DizimistaId dizimistaId) {
        return jpaRepository.findByDizimistaIdOrderByDataDevolucaoDesc(dizimistaId.value()).stream()
                .map(DevolucaoDizimoEntity::paraDominio)
                .toList();
    }

    @Override
    public List<DevolucaoDizimo> listarPorCompetenciaEntre(YearMonth inicio, YearMonth fim) {
        return jpaRepository.findByCompetenciaBetweenOrderByDataDevolucaoDesc(inicio.toString(), fim.toString())
                .stream()
                .map(DevolucaoDizimoEntity::paraDominio)
                .toList();
    }

    @Override
    public List<DevolucaoDizimo> listarPorCompetencia(YearMonth competencia) {
        return jpaRepository.findByCompetenciaOrderByDataDevolucaoDesc(competencia.toString()).stream()
                .map(DevolucaoDizimoEntity::paraDominio)
                .toList();
    }

    @Override
    public long contarNoAno(int ano) {
        return jpaRepository.countByCompetenciaStartingWith(ano + "-");
    }
}
