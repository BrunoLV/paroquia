package br.com.nsfatima.gestao.organizacao.infrastructure.persistence.adapter;

import br.com.nsfatima.gestao.organizacao.domain.port.ConsultaNomeOrganizacaoPort;
import br.com.nsfatima.gestao.organizacao.infrastructure.persistence.entity.OrganizacaoEntity;
import br.com.nsfatima.gestao.organizacao.infrastructure.persistence.repository.OrganizacaoJpaRepository;
import org.springframework.stereotype.Component;

import java.util.HashMap;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

/** Adaptador JPA de {@link ConsultaNomeOrganizacaoPort}. */
@Component
public class ConsultaNomeOrganizacaoAdapter implements ConsultaNomeOrganizacaoPort {

    private final OrganizacaoJpaRepository repository;

    public ConsultaNomeOrganizacaoAdapter(OrganizacaoJpaRepository repository) {
        this.repository = repository;
    }

    @Override
    public Map<UUID, String> buscarNomesPorIds(Set<UUID> ids) {
        if (ids == null || ids.isEmpty()) {
            return Map.of();
        }
        Map<UUID, String> nomes = new HashMap<>();
        for (OrganizacaoEntity entity : repository.findAllById(ids)) {
            nomes.put(entity.getId(), entity.getNome());
        }
        return nomes;
    }
}
