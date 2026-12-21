package br.com.nsfatima.gestao.catequese.application.service;

import br.com.nsfatima.gestao.catequese.application.dto.CatequeseModelos.ContextoAcessoResumo;
import br.com.nsfatima.gestao.catequese.domain.exception.AcessoCatequeseNegadoException;
import br.com.nsfatima.gestao.catequese.domain.policy.PoliticaAcessoCatequese;
import br.com.nsfatima.gestao.catequese.domain.policy.PoliticaAcessoCatequese.DecisaoAcesso;
import br.com.nsfatima.gestao.catequese.domain.policy.PoliticaAcessoCatequese.EntradaAcesso;
import br.com.nsfatima.gestao.catequese.domain.port.TurmaCatequeseRepository;
import br.com.nsfatima.gestao.iam.domain.repository.ConsultaFielDoUsuarioPort;
import br.com.nsfatima.gestao.membro.domain.repository.ConsultaVinculoMembroPort;
import br.com.nsfatima.gestao.organizacao.domain.model.Organizacao;
import br.com.nsfatima.gestao.organizacao.domain.model.UnidadeTerritorialDados;
import br.com.nsfatima.gestao.organizacao.domain.repository.OrganizacaoRepository;
import br.com.nsfatima.gestao.organizacao.domain.repository.UnidadeTerritorialOperacoesPort;
import br.com.nsfatima.gestao.support.application.port.out.ResolvedorAtorPort;
import br.com.nsfatima.gestao.support.domain.security.AtorContexto;
import br.com.nsfatima.gestao.support.domain.security.AutoridadeNormalizer;
import java.text.Normalizer;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;
import org.springframework.stereotype.Service;

/** Resolve o contexto de autorização RBAC + ABAC do ator autenticado no módulo Catequese. */
@Service
public class ResolvedorAcessoCatequeseService {

    private final ResolvedorAtorPort resolvedorAtor;
    private final ConsultaFielDoUsuarioPort consultaFielDoUsuario;
    private final ConsultaVinculoMembroPort consultaVinculoMembro;
    private final OrganizacaoRepository organizacaoRepository;
    private final UnidadeTerritorialOperacoesPort unidadeTerritorialPort;
    private final TurmaCatequeseRepository turmaRepository;
    private final PoliticaAcessoCatequese politica = new PoliticaAcessoCatequese();

    public ResolvedorAcessoCatequeseService(
            ResolvedorAtorPort resolvedorAtor,
            ConsultaFielDoUsuarioPort consultaFielDoUsuario,
            ConsultaVinculoMembroPort consultaVinculoMembro,
            OrganizacaoRepository organizacaoRepository,
            UnidadeTerritorialOperacoesPort unidadeTerritorialPort,
            TurmaCatequeseRepository turmaRepository) {
        this.resolvedorAtor = resolvedorAtor;
        this.consultaFielDoUsuario = consultaFielDoUsuario;
        this.consultaVinculoMembro = consultaVinculoMembro;
        this.organizacaoRepository = organizacaoRepository;
        this.unidadeTerritorialPort = unidadeTerritorialPort;
        this.turmaRepository = turmaRepository;
    }

    public ContextoAcessoCatequese resolverObrigatorio() {
        AtorContexto ator = resolvedorAtor.resolverObrigatorio();
        UUID fielId = ator.usuarioId() == null
                ? null
                : consultaFielDoUsuario.buscarFielIdPorUsuarioId(ator.usuarioId()).orElse(null);

        boolean coordenadorCatequese = verificarCoordenadorCatequese(ator.role(), fielId);
        Set<UUID> turmasDoCatequista = fielId == null
                ? Set.of()
                : turmaRepository.listarTurmaIdsPorCatequistaFielId(fielId);

        DecisaoAcesso decisao = politica.resolver(new EntradaAcesso(
                ator.role(), fielId, coordenadorCatequese, turmasDoCatequista));
        if (!decisao.podeAcessarModulo()) {
            throw new AcessoCatequeseNegadoException(
                    "Acesso negado ao módulo Catequese para o papel atual (LGPD / CIC 1983).");
        }
        return new ContextoAcessoCatequese(ator.actor(), fielId, decisao);
    }

    public ContextoAcessoResumo resumirAcesso() {
        DecisaoAcesso d = resolverObrigatorio().decisao();
        return new ContextoAcessoResumo(
                d.nivel().name(),
                d.podeGerenciarPlanos(),
                d.podeHomologarPlano(),
                d.podeGerenciarMinistros(),
                d.podeGerenciarItinerarios(),
                d.podeGerenciarTurmas(),
                d.podeGerenciarInscricoes(),
                d.podeDecidirAdmissaoTardia(),
                d.podeGerenciarCelebracoes(),
                d.podeGerarRascunhosSacramentos(),
                d.podeVerRelatorioGerencial(),
                List.copyOf(d.turmasDoCatequista()));
    }

    public Map<UUID, String> mapaNomesUnidades() {
        return unidadeTerritorialPort.listar().stream()
                .collect(Collectors.toMap(UnidadeTerritorialDados::id, UnidadeTerritorialDados::nome));
    }

    private boolean verificarCoordenadorCatequese(String roleBruto, UUID fielId) {
        String normalizado = normalizar(AutoridadeNormalizer.semPrefixoRole(roleBruto));
        boolean ehCoordenador = normalizado.equals("coordenador") || normalizado.endsWith("_coordenador");
        if (!ehCoordenador || fielId == null) {
            return false;
        }
        List<UUID> orgIds = consultaVinculoMembro.listarOrganizacoesAtivasDoFiel(fielId);
        if (orgIds.isEmpty()) {
            return false;
        }
        Map<UUID, Organizacao> orgs = organizacaoRepository.findAll().stream()
                .collect(Collectors.toMap(Organizacao::getId, o -> o, (a, b) -> a));
        return orgIds.stream()
                .map(orgs::get)
                .anyMatch(this::ehPastoralCatequese);
    }

    private boolean ehPastoralCatequese(Organizacao org) {
        return org != null && org.isAtivo() && normalizar(org.getNome()).contains("catequese");
    }

    private static String normalizar(String texto) {
        if (texto == null) {
            return "";
        }
        return Normalizer.normalize(texto, Normalizer.Form.NFD)
                .replaceAll("\\p{M}+", "")
                .toLowerCase(Locale.ROOT)
                .replace('-', '_')
                .trim();
    }

    public record ContextoAcessoCatequese(String actor, UUID fielId, DecisaoAcesso decisao) {
    }
}
