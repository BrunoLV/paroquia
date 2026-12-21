package br.com.nsfatima.gestao.governanca.infrastructure.persistence.adapter;

import br.com.nsfatima.gestao.governanca.domain.model.RipdAvaliacao;
import br.com.nsfatima.gestao.governanca.domain.port.RipdAvaliacaoRepository;
import br.com.nsfatima.gestao.governanca.infrastructure.persistence.entity.RipdAvaliacaoEntity;
import br.com.nsfatima.gestao.governanca.infrastructure.persistence.repository.RipdAvaliacaoJpaRepository;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.stereotype.Component;

/** Adaptador JPA da porta {@link RipdAvaliacaoRepository}. */
@Component
public class RipdAvaliacaoRepositoryAdapter implements RipdAvaliacaoRepository {

    private final RipdAvaliacaoJpaRepository jpaRepository;

    public RipdAvaliacaoRepositoryAdapter(RipdAvaliacaoJpaRepository jpaRepository) {
        this.jpaRepository = jpaRepository;
    }

    @Override
    public List<RipdAvaliacao> listarTodas() {
        return jpaRepository.findAllByOrderByCodigoAsc().stream().map(RipdAvaliacaoEntity::toDomain).toList();
    }

    @Override
    public Optional<RipdAvaliacao> buscarPorId(UUID id) {
        return jpaRepository.findById(id).map(RipdAvaliacaoEntity::toDomain);
    }

    @Override
    public RipdAvaliacao salvar(RipdAvaliacao avaliacao) {
        RipdAvaliacaoEntity entity = jpaRepository.findById(avaliacao.id()).orElseGet(RipdAvaliacaoEntity::new);
        entity.aplicar(avaliacao);
        return jpaRepository.save(entity).toDomain();
    }
}
