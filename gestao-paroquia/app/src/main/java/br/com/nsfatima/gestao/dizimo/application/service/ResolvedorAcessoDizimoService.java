package br.com.nsfatima.gestao.dizimo.application.service;

import br.com.nsfatima.gestao.dizimo.domain.exception.AcessoDizimoNegadoException;
import br.com.nsfatima.gestao.dizimo.domain.policy.PoliticaAcessoDizimo;
import br.com.nsfatima.gestao.dizimo.domain.policy.PoliticaAcessoDizimo.DecisaoAcesso;
import br.com.nsfatima.gestao.dizimo.domain.policy.PoliticaAcessoDizimo.EntradaAcesso;
import br.com.nsfatima.gestao.iam.domain.repository.ConsultaFielDoUsuarioPort;
import br.com.nsfatima.gestao.membro.domain.repository.ConsultaVinculoMembroPort;
import br.com.nsfatima.gestao.organizacao.domain.model.Organizacao;
import br.com.nsfatima.gestao.organizacao.domain.model.UnidadeTerritorialDados;
import br.com.nsfatima.gestao.organizacao.domain.repository.OrganizacaoRepository;
import br.com.nsfatima.gestao.organizacao.domain.repository.UnidadeTerritorialOperacoesPort;
import br.com.nsfatima.gestao.support.application.port.out.ResolvedorAtorPort;
import br.com.nsfatima.gestao.support.domain.security.AtorContexto;
import java.text.Normalizer;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;
import org.springframework.stereotype.Service;

/**
 * Resolve o {@link DecisaoAcesso} do ator autenticado para o módulo Dízimo (RBAC + ABAC),
 * identificando vínculos ativos na Pastoral do Dízimo e mapeando sua comunidade de escopo.
 */
@Service
public class ResolvedorAcessoDizimoService {

    private final ResolvedorAtorPort resolvedorAtor;
    private final ConsultaFielDoUsuarioPort consultaFielDoUsuario;
    private final ConsultaVinculoMembroPort consultaVinculoMembro;
    private final OrganizacaoRepository organizacaoRepository;
    private final UnidadeTerritorialOperacoesPort unidadeTerritorialPort;
    private final PoliticaAcessoDizimo politicaAcesso = new PoliticaAcessoDizimo();

    public ResolvedorAcessoDizimoService(
            ResolvedorAtorPort resolvedorAtor,
            ConsultaFielDoUsuarioPort consultaFielDoUsuario,
            ConsultaVinculoMembroPort consultaVinculoMembro,
            OrganizacaoRepository organizacaoRepository,
            UnidadeTerritorialOperacoesPort unidadeTerritorialPort) {
        this.resolvedorAtor = resolvedorAtor;
        this.consultaFielDoUsuario = consultaFielDoUsuario;
        this.consultaVinculoMembro = consultaVinculoMembro;
        this.organizacaoRepository = organizacaoRepository;
        this.unidadeTerritorialPort = unidadeTerritorialPort;
    }

    public ContextoAcessoDizimo resolverObrigatorio() {
        AtorContexto ator = resolvedorAtor.resolverObrigatorio();
        UUID fielId = ator.usuarioId() == null
                ? null
                : consultaFielDoUsuario.buscarFielIdPorUsuarioId(ator.usuarioId()).orElse(null);
        Set<UUID> unidadesEscopo = new HashSet<>();
        boolean vinculadoPastoralDizimo = false;

        if (fielId != null) {
            vinculadoPastoralDizimo = resolverUnidadesPastoralDizimo(fielId, unidadesEscopo);
        }
        DecisaoAcesso decisao = politicaAcesso.resolver(
                new EntradaAcesso(ator.role(), fielId, vinculadoPastoralDizimo, Set.copyOf(unidadesEscopo)));
        if (!decisao.podeAcessarModulo()) {
            throw new AcessoDizimoNegadoException(
                    "Acesso negado ao módulo Dízimo para o papel atual (LGPD / CIC 1983).");
        }
        return new ContextoAcessoDizimo(ator.actor(), fielId, decisao);
    }

    public Map<UUID, String> mapaNomesUnidades() {
        return unidadeTerritorialPort.listar().stream()
                .collect(Collectors.toMap(UnidadeTerritorialDados::id, UnidadeTerritorialDados::nome));
    }

    private boolean resolverUnidadesPastoralDizimo(UUID fielId, Set<UUID> unidadesDestino) {
        List<UUID> orgIds = consultaVinculoMembro.listarOrganizacoesAtivasDoFiel(fielId);
        if (orgIds.isEmpty()) {
            return false;
        }
        Map<UUID, Organizacao> todasOrgs = new HashMap<>();
        organizacaoRepository.findAll().forEach(o -> todasOrgs.put(o.getId(), o));
        Set<UUID> unidadesValidas = mapaNomesUnidades().keySet();

        boolean encontrouPastoral = false;
        for (UUID orgId : orgIds) {
            Organizacao org = todasOrgs.get(orgId);
            if (!ehPastoralDoDizimo(org)) {
                continue;
            }
            encontrouPastoral = true;
            resolverUnidadeAncestral(org, todasOrgs, unidadesValidas, unidadesDestino);
        }
        return encontrouPastoral;
    }

    private void resolverUnidadeAncestral(
            Organizacao org,
            Map<UUID, Organizacao> todasOrgs,
            Set<UUID> unidadesValidas,
            Set<UUID> destino) {
        UUID atual = org.getParentId();
        for (int i = 0; i < 4 && atual != null; i++) {
            if (unidadesValidas.contains(atual)) {
                destino.add(atual);
                return;
            }
            Organizacao pai = todasOrgs.get(atual);
            atual = pai == null ? null : pai.getParentId();
        }
    }

    private boolean ehPastoralDoDizimo(Organizacao org) {
        if (org == null || !org.isAtivo() || org.getNome() == null) {
            return false;
        }
        String normalizado = Normalizer.normalize(org.getNome(), Normalizer.Form.NFD)
                .replaceAll("\\p{M}+", "")
                .toLowerCase(Locale.ROOT);
        return normalizado.contains("dizimo");
    }

    public record ContextoAcessoDizimo(String actor, UUID fielId, DecisaoAcesso decisao) {
    }
}
