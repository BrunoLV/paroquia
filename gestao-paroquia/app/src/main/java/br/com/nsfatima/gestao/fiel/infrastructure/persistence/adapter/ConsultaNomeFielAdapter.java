package br.com.nsfatima.gestao.fiel.infrastructure.persistence.adapter;

import br.com.nsfatima.gestao.fiel.domain.repository.ConsultaNomeFielPort;
import br.com.nsfatima.gestao.fiel.infrastructure.persistence.entity.FielEntity;
import br.com.nsfatima.gestao.fiel.infrastructure.persistence.repository.FielJpaRepository;
import java.util.Optional;
import java.util.UUID;
import org.springframework.stereotype.Component;

/** Adaptador JPA de {@link ConsultaNomeFielPort}. */
@Component
public class ConsultaNomeFielAdapter implements ConsultaNomeFielPort {

    private final FielJpaRepository fielRepository;

    public ConsultaNomeFielAdapter(FielJpaRepository fielRepository) {
        this.fielRepository = fielRepository;
    }

    @Override
    public Optional<String> buscarNomePorId(UUID fielId) {
        return fielRepository.findById(fielId).map(FielEntity::getNome);
    }
}
