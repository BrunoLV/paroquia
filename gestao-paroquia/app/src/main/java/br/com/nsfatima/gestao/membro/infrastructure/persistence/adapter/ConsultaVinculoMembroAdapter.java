package br.com.nsfatima.gestao.membro.infrastructure.persistence.adapter;

import br.com.nsfatima.gestao.membro.domain.repository.ConsultaVinculoMembroPort;
import br.com.nsfatima.gestao.membro.infrastructure.persistence.entity.MembroGrupoEntity;
import br.com.nsfatima.gestao.membro.infrastructure.persistence.repository.MembroGrupoJpaRepository;
import java.util.List;
import java.util.UUID;
import org.springframework.stereotype.Component;

/** Adaptador JPA de {@link ConsultaVinculoMembroPort}. */
@Component
public class ConsultaVinculoMembroAdapter implements ConsultaVinculoMembroPort {

    private final MembroGrupoJpaRepository membroGrupoRepository;

    public ConsultaVinculoMembroAdapter(MembroGrupoJpaRepository membroGrupoRepository) {
        this.membroGrupoRepository = membroGrupoRepository;
    }

    @Override
    public boolean pertenceAoGrupoAtivo(UUID fielId, UUID organizacaoId) {
        return membroGrupoRepository.findByFielIdAndOrganizacaoIdAndAtivoTrue(fielId, organizacaoId).isPresent();
    }

    @Override
    public List<UUID> listarOrganizacoesAtivasDoFiel(UUID fielId) {
        return membroGrupoRepository.findByFielIdAndAtivoTrue(fielId).stream()
                .map(MembroGrupoEntity::getOrganizacaoId)
                .distinct()
                .toList();
    }
}
