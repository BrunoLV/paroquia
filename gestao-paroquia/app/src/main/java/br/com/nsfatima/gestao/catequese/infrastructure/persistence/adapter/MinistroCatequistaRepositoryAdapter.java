package br.com.nsfatima.gestao.catequese.infrastructure.persistence.adapter;

import br.com.nsfatima.gestao.catequese.domain.model.MinistroCatequista;
import br.com.nsfatima.gestao.catequese.domain.port.MinistroCatequistaRepository;
import br.com.nsfatima.gestao.catequese.infrastructure.persistence.entity.MinistroCatequistaEntity;
import br.com.nsfatima.gestao.catequese.infrastructure.persistence.repository.MinistroCatequistaJpaRepository;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.stereotype.Component;

/** Adaptador JPA de {@link MinistroCatequistaRepository}. */
@Component
public class MinistroCatequistaRepositoryAdapter implements MinistroCatequistaRepository {

    private final MinistroCatequistaJpaRepository repository;

    public MinistroCatequistaRepositoryAdapter(MinistroCatequistaJpaRepository repository) {
        this.repository = repository;
    }

    @Override
    public MinistroCatequista salvar(MinistroCatequista ministro) {
        return repository.save(MinistroCatequistaEntity.deDominio(ministro)).paraDominio();
    }

    @Override
    public Optional<MinistroCatequista> buscarPorId(UUID id) {
        return repository.findById(id).map(MinistroCatequistaEntity::paraDominio);
    }

    @Override
    public Optional<MinistroCatequista> buscarPorFielId(UUID fielId) {
        return repository.findByFielId(fielId).map(MinistroCatequistaEntity::paraDominio);
    }

    @Override
    public List<MinistroCatequista> listarTodos() {
        return repository.findAllByOrderByDataInstituicaoDesc().stream()
                .map(MinistroCatequistaEntity::paraDominio)
                .toList();
    }
}
