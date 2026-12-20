package br.com.nsfatima.gestao.observabilidade.infrastructure.persistence.adapter;

import br.com.nsfatima.gestao.observabilidade.domain.model.AuditoriaOperacaoRegistro;
import br.com.nsfatima.gestao.observabilidade.domain.port.AuditoriaOperacaoRepositoryPort;
import br.com.nsfatima.gestao.observabilidade.infrastructure.persistence.entity.AuditoriaOperacaoEntity;
import br.com.nsfatima.gestao.observabilidade.infrastructure.persistence.repository.AuditoriaOperacaoJpaRepository;
import org.springframework.stereotype.Component;

import java.util.List;

/**
 * Adaptador JPA da porta {@link AuditoriaOperacaoRepositoryPort}.
 */
@Component
public class AuditoriaOperacaoRepositoryAdapter implements AuditoriaOperacaoRepositoryPort {

    private final AuditoriaOperacaoJpaRepository repository;

    public AuditoriaOperacaoRepositoryAdapter(AuditoriaOperacaoJpaRepository repository) {
        this.repository = repository;
    }

    @Override
    public void salvar(AuditoriaOperacaoRegistro registro) {
        AuditoriaOperacaoEntity entity = new AuditoriaOperacaoEntity();
        entity.setId(registro.id());
        entity.setOrganizacaoId(registro.organizacaoId());
        entity.setEventoId(registro.eventoId());
        entity.setRecursoTipo(registro.recursoTipo());
        entity.setRecursoId(registro.recursoId());
        entity.setAcao(registro.acao());
        entity.setResultado(registro.resultado());
        entity.setAtor(registro.ator());
        entity.setAtorUsuarioId(registro.atorUsuarioId());
        entity.setCorrelationId(registro.correlationId());
        entity.setDetalhesAuditaveisJson(registro.detalhesAuditaveisJson());
        entity.setOcorridoEmUtc(registro.ocorridoEmUtc());
        repository.save(entity);
    }

    @Override
    public List<AuditoriaOperacaoRegistro> buscarTrilha(FiltroTrilha filtro) {
        return repository.findForTrail(
                        filtro.organizacaoId(),
                        filtro.inicio(),
                        filtro.fim(),
                        filtro.ator(),
                        filtro.acao(),
                        filtro.resultado(),
                        filtro.correlationId())
                .stream()
                .map(AuditoriaOperacaoRepositoryAdapter::toRegistro)
                .toList();
    }

    private static AuditoriaOperacaoRegistro toRegistro(AuditoriaOperacaoEntity entity) {
        return new AuditoriaOperacaoRegistro(
                entity.getId(),
                entity.getOrganizacaoId(),
                entity.getEventoId(),
                entity.getRecursoTipo(),
                entity.getRecursoId(),
                entity.getAcao(),
                entity.getResultado(),
                entity.getAtor(),
                entity.getAtorUsuarioId(),
                entity.getCorrelationId(),
                entity.getDetalhesAuditaveisJson(),
                entity.getOcorridoEmUtc());
    }
}
