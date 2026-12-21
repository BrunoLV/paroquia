package br.com.nsfatima.gestao.dizimo.infrastructure.persistence.adapter;

import br.com.nsfatima.gestao.dizimo.domain.model.Dizimista;
import br.com.nsfatima.gestao.dizimo.domain.model.DizimistaId;
import br.com.nsfatima.gestao.dizimo.domain.port.DizimistaRepository;
import br.com.nsfatima.gestao.dizimo.domain.type.StatusDizimista;
import br.com.nsfatima.gestao.dizimo.infrastructure.persistence.entity.DizimistaEntity;
import br.com.nsfatima.gestao.dizimo.infrastructure.persistence.repository.DizimistaJpaRepository;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.stereotype.Component;

/** Adaptador JPA de {@link DizimistaRepository}. */
@Component
public class DizimistaRepositoryAdapter implements DizimistaRepository {

    private final DizimistaJpaRepository jpaRepository;

    public DizimistaRepositoryAdapter(DizimistaJpaRepository jpaRepository) {
        this.jpaRepository = jpaRepository;
    }

    @Override
    public Dizimista salvar(Dizimista dizimista) {
        return jpaRepository.save(DizimistaEntity.deDominio(dizimista)).paraDominio();
    }

    @Override
    public Optional<Dizimista> buscarPorId(DizimistaId id) {
        return jpaRepository.findById(id.value()).map(DizimistaEntity::paraDominio);
    }

    @Override
    public Optional<Dizimista> buscarPorFielId(UUID fielId) {
        return jpaRepository.findByFielId(fielId).map(DizimistaEntity::paraDominio);
    }

    @Override
    public List<Dizimista> listarTodos() {
        return jpaRepository.findAll().stream().map(DizimistaEntity::paraDominio).toList();
    }

    @Override
    public List<Dizimista> listarPorStatus(StatusDizimista status) {
        return jpaRepository.findByStatus(status).stream().map(DizimistaEntity::paraDominio).toList();
    }

    @Override
    public boolean existePorFielId(UUID fielId) {
        return jpaRepository.existsByFielId(fielId);
    }

    @Override
    public long contarTotal() {
        return jpaRepository.count();
    }

    @Override
    public boolean existePorCodigo(String codigoDizimista) {
        return jpaRepository.existsByCodigoDizimista(codigoDizimista);
    }
}
