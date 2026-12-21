package br.com.nsfatima.gestao.governanca.infrastructure.persistence.adapter;

import br.com.nsfatima.gestao.governanca.domain.model.IncidenteSeguranca;
import br.com.nsfatima.gestao.governanca.domain.port.IncidenteSegurancaRepository;
import br.com.nsfatima.gestao.governanca.infrastructure.persistence.entity.IncidenteSegurancaEntity;
import br.com.nsfatima.gestao.governanca.infrastructure.persistence.mapper.IncidenteSegurancaMapper;
import br.com.nsfatima.gestao.governanca.infrastructure.persistence.repository.IncidenteSegurancaJpaRepository;
import jakarta.persistence.EntityNotFoundException;
import java.util.Optional;
import java.util.UUID;
import org.springframework.stereotype.Component;

/** Adaptador JPA da porta {@link IncidenteSegurancaRepository}. */
@Component
public class IncidenteSegurancaRepositoryAdapter implements IncidenteSegurancaRepository {

    private final IncidenteSegurancaJpaRepository jpaRepository;
    private final IncidenteSegurancaMapper mapper;

    public IncidenteSegurancaRepositoryAdapter(
            IncidenteSegurancaJpaRepository jpaRepository,
            IncidenteSegurancaMapper mapper) {
        this.jpaRepository = jpaRepository;
        this.mapper = mapper;
    }

    @Override
    public Optional<IncidentePersistido> buscarPorId(UUID id) {
        return jpaRepository.findById(id)
                .map(e -> new IncidentePersistido(mapper.toDomain(e), e.getCriadoEmUtc()));
    }

    @Override
    public IncidentePersistido salvar(IncidenteSeguranca incidente) {
        IncidenteSegurancaEntity entity = jpaRepository.findById(incidente.id())
                .orElseThrow(() -> new EntityNotFoundException("Incidente de segurança não encontrado."));
        mapper.aplicar(incidente, entity);
        IncidenteSegurancaEntity salvo = jpaRepository.save(entity);
        return new IncidentePersistido(mapper.toDomain(salvo), salvo.getCriadoEmUtc());
    }
}
