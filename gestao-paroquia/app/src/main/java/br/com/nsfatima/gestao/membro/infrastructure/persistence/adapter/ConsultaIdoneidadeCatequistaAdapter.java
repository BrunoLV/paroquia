package br.com.nsfatima.gestao.membro.infrastructure.persistence.adapter;

import br.com.nsfatima.gestao.membro.domain.repository.ConsultaIdoneidadeCatequistaPort;
import br.com.nsfatima.gestao.membro.infrastructure.persistence.entity.MembroGrupoEntity;
import br.com.nsfatima.gestao.membro.infrastructure.persistence.repository.MembroGrupoJpaRepository;
import br.com.nsfatima.gestao.organizacao.domain.model.TipoOrganizacao;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.stereotype.Component;

/** Adaptador JPA de {@link ConsultaIdoneidadeCatequistaPort}. */
@Component
public class ConsultaIdoneidadeCatequistaAdapter implements ConsultaIdoneidadeCatequistaPort {

    private final MembroGrupoJpaRepository membroGrupoRepository;

    public ConsultaIdoneidadeCatequistaAdapter(MembroGrupoJpaRepository membroGrupoRepository) {
        this.membroGrupoRepository = membroGrupoRepository;
    }

    @Override
    public Optional<IdoneidadeCatequistaSnapshot> buscarVinculoAtivo(UUID fielId, UUID organizacaoId) {
        if (fielId == null) {
            return Optional.empty();
        }
        if (organizacaoId != null) {
            return membroGrupoRepository.findByFielIdAndOrganizacaoIdAndAtivoTrue(fielId, organizacaoId)
                    .map(ConsultaIdoneidadeCatequistaAdapter::paraSnapshot);
        }
        return membroGrupoRepository.findByFielIdAndAtivoTrue(fielId).stream()
                .filter(m -> m.getTipoOrganizacao() == TipoOrganizacao.PASTORAL)
                .findFirst()
                .map(ConsultaIdoneidadeCatequistaAdapter::paraSnapshot);
    }

    @Override
    public List<IdoneidadeCatequistaSnapshot> listarVinculosAtivosDaOrganizacao(UUID organizacaoId) {
        if (organizacaoId == null) {
            return List.of();
        }
        return membroGrupoRepository.findByOrganizacaoIdAndAtivoTrue(organizacaoId).stream()
                .map(ConsultaIdoneidadeCatequistaAdapter::paraSnapshot)
                .toList();
    }

    private static IdoneidadeCatequistaSnapshot paraSnapshot(MembroGrupoEntity entity) {
        return new IdoneidadeCatequistaSnapshot(
                entity.getFielId(),
                entity.getOrganizacaoId(),
                entity.getPapel(),
                entity.getFormacaoConcluidaEm(),
                entity.getTermoProtecaoMenoresEm(),
                entity.getTermoProtecaoMenoresValidoAte());
    }
}
