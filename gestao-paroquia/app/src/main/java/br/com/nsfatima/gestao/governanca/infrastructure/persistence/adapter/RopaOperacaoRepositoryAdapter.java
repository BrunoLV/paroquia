package br.com.nsfatima.gestao.governanca.infrastructure.persistence.adapter;

import br.com.nsfatima.gestao.governanca.domain.model.RopaOperacao;
import br.com.nsfatima.gestao.governanca.domain.port.RopaOperacaoRepository;
import br.com.nsfatima.gestao.governanca.infrastructure.persistence.entity.RopaOperacaoEntity;
import br.com.nsfatima.gestao.governanca.infrastructure.persistence.repository.RopaOperacaoJpaRepository;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.stereotype.Component;

/** Adaptador JPA da porta {@link RopaOperacaoRepository}. */
@Component
public class RopaOperacaoRepositoryAdapter implements RopaOperacaoRepository {

    private final RopaOperacaoJpaRepository jpaRepository;

    public RopaOperacaoRepositoryAdapter(RopaOperacaoJpaRepository jpaRepository) {
        this.jpaRepository = jpaRepository;
    }

    @Override
    public List<RopaOperacao> listarTodas() {
        return jpaRepository.findAllByOrderByCodigoAsc().stream().map(RopaOperacaoEntity::toDomain).toList();
    }

    @Override
    public Optional<RopaOperacao> buscarPorId(UUID id) {
        return jpaRepository.findById(id).map(RopaOperacaoEntity::toDomain);
    }

    @Override
    public RopaOperacao salvar(RopaOperacao operacao) {
        RopaOperacaoEntity entity = jpaRepository.findById(operacao.id()).orElseGet(RopaOperacaoEntity::new);
        entity.aplicar(operacao);
        return jpaRepository.save(entity).toDomain();
    }
}
