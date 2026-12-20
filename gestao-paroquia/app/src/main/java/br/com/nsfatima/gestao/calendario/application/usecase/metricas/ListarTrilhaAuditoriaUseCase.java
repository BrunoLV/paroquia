package br.com.nsfatima.gestao.calendario.application.usecase.metricas;

import br.com.nsfatima.gestao.calendario.domain.policy.PeriodoOperacionalPolicy;
import br.com.nsfatima.gestao.iam.infrastructure.security.UsuarioDetails;
import br.com.nsfatima.gestao.observabilidade.application.service.AuditoriaQueryService;
import br.com.nsfatima.gestao.observabilidade.domain.model.AuditoriaOperacaoItem;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

/**
 * Consulta e extrai a trilha consolidada de auditoria de eventos para conformidade.
 */
@Service
public class ListarTrilhaAuditoriaUseCase {

    private final AuditoriaQueryService auditLogQueryService;
    private final PeriodoOperacionalPolicy periodoOperacionalPolicy;

    public ListarTrilhaAuditoriaUseCase(
            AuditoriaQueryService auditLogQueryService,
            PeriodoOperacionalPolicy periodoOperacionalPolicy) {
        this.auditLogQueryService = auditLogQueryService;
        this.periodoOperacionalPolicy = periodoOperacionalPolicy;
    }

    /** Resultado puro da consulta da trilha de auditoria para mapeamento na camada de API. */
    public record ResultadoTrilha(
            UUID organizacaoId,
            PeriodoOperacionalPolicy.ResolvedPeriod periodo,
            List<AuditoriaOperacaoItem> items) {
    }

    /**
     * Fornece uma listagem detalhada e filtrada das operações do sistema, permitindo revisões de segurança
     * abrangentes e rastreamento de atividade em todo o domínio de calendário.
     */
    public ResultadoTrilha execute(
            UUID organizacaoId,
            String granularidade,
            Instant inicio,
            Instant fim,
            String ator,
            String acao,
            String resultado,
            String correlationId) {
        assertAccessToOrganization(organizacaoId);
        PeriodoOperacionalPolicy.ResolvedPeriod periodo = periodoOperacionalPolicy.resolve(granularidade, inicio, fim);

        List<AuditoriaOperacaoItem> items = auditLogQueryService.findAuditTrail(
                organizacaoId,
                periodo.inicio(),
                periodo.fim(),
                ator,
                acao,
                resultado,
                correlationId);

        return new ResultadoTrilha(organizacaoId, periodo, items);
    }

    private void assertAccessToOrganization(UUID organizacaoId) {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !(authentication.getPrincipal() instanceof UsuarioDetails usuarioDetails)) {
            throw new AccessDeniedException("Usuário autenticado é obrigatório");
        }
        if (usuarioDetails.findVinculoPorOrganizacao(organizacaoId).isEmpty()) {
            throw new AccessDeniedException(
                    "Usuário não pode consultar dados de auditoria fora do escopo da organização responsável");
        }
    }
}
