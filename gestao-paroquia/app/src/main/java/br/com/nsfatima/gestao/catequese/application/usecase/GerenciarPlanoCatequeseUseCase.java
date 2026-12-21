package br.com.nsfatima.gestao.catequese.application.usecase;

import br.com.nsfatima.gestao.catequese.application.dto.CatequeseModelos.PlanoView;
import br.com.nsfatima.gestao.catequese.application.dto.CatequeseModelos.SalvarPlanoComando;
import br.com.nsfatima.gestao.catequese.application.service.ResolvedorAcessoCatequeseService;
import br.com.nsfatima.gestao.catequese.application.service.ResolvedorAcessoCatequeseService.ContextoAcessoCatequese;
import br.com.nsfatima.gestao.catequese.domain.exception.AcessoCatequeseNegadoException;
import br.com.nsfatima.gestao.catequese.domain.exception.RecursoCatequeseNaoEncontradoException;
import br.com.nsfatima.gestao.catequese.domain.model.PlanoCatequese;
import br.com.nsfatima.gestao.catequese.domain.port.PlanoCatequeseRepository;
import br.com.nsfatima.gestao.catequese.domain.type.StatusPlanoCatequese;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Caso de uso de gestão e homologação dos planos de catequese (Cân. 776 CIC). */
@Service
public class GerenciarPlanoCatequeseUseCase {

    private final PlanoCatequeseRepository repository;
    private final ResolvedorAcessoCatequeseService acessoService;

    public GerenciarPlanoCatequeseUseCase(
            PlanoCatequeseRepository repository,
            ResolvedorAcessoCatequeseService acessoService) {
        this.repository = repository;
        this.acessoService = acessoService;
    }

    @Transactional(readOnly = true)
    public List<PlanoView> listar() {
        acessoService.resolverObrigatorio();
        Map<UUID, String> unidades = acessoService.mapaNomesUnidades();
        return repository.listarTodos().stream()
                .map(p -> paraView(p, unidades))
                .toList();
    }

    @Transactional
    public PlanoView criar(SalvarPlanoComando cmd) {
        ContextoAcessoCatequese ctx = acessoService.resolverObrigatorio();
        exigirGestaoPlanos(ctx);
        PlanoCatequese novo = new PlanoCatequese(
                UUID.randomUUID(), cmd.anoReferencia(), cmd.unidadeTerritorialId(), cmd.titulo(),
                cmd.diretrizDiocesana(), cmd.objetivosPastorais(), cmd.planoFormacaoCatequistas(),
                cmd.planoEncontrosFamilias(), cmd.idadeMinimaInfantil(), cmd.idadeMinimaCrisma(),
                cmd.idadeMinimaAdultos(), StatusPlanoCatequese.RASCUNHO, null, null);
        return paraView(repository.salvar(novo), acessoService.mapaNomesUnidades());
    }

    @Transactional
    public PlanoView atualizar(UUID id, SalvarPlanoComando cmd) {
        ContextoAcessoCatequese ctx = acessoService.resolverObrigatorio();
        exigirGestaoPlanos(ctx);
        PlanoCatequese atual = buscarOuFalhar(id);
        PlanoCatequese atualizado = new PlanoCatequese(
                atual.id(), cmd.anoReferencia(), cmd.unidadeTerritorialId(), cmd.titulo(),
                cmd.diretrizDiocesana(), cmd.objetivosPastorais(), cmd.planoFormacaoCatequistas(),
                cmd.planoEncontrosFamilias(), cmd.idadeMinimaInfantil(), cmd.idadeMinimaCrisma(),
                cmd.idadeMinimaAdultos(), atual.status(), atual.homologadoPor(), atual.homologadoEmUtc());
        return paraView(repository.salvar(atualizado), acessoService.mapaNomesUnidades());
    }

    @Transactional
    public PlanoView homologar(UUID id) {
        ContextoAcessoCatequese ctx = acessoService.resolverObrigatorio();
        if (!ctx.decisao().podeHomologarPlano()) {
            throw new AcessoCatequeseNegadoException("Apenas o Pároco ou Bispo pode homologar o plano de catequese.");
        }
        PlanoCatequese salvo = repository.salvar(buscarOuFalhar(id).homologar(ctx.actor(), Instant.now()));
        return paraView(salvo, acessoService.mapaNomesUnidades());
    }

    @Transactional
    public PlanoView encerrar(UUID id) {
        ContextoAcessoCatequese ctx = acessoService.resolverObrigatorio();
        if (!ctx.decisao().podeHomologarPlano()) {
            throw new AcessoCatequeseNegadoException("Apenas o Pároco ou Bispo pode encerrar o plano de catequese.");
        }
        return paraView(repository.salvar(buscarOuFalhar(id).encerrar()), acessoService.mapaNomesUnidades());
    }

    private PlanoCatequese buscarOuFalhar(UUID id) {
        return repository.buscarPorId(id)
                .orElseThrow(() -> new RecursoCatequeseNaoEncontradoException("Plano de catequese não encontrado."));
    }

    private static void exigirGestaoPlanos(ContextoAcessoCatequese ctx) {
        if (!ctx.decisao().podeGerenciarPlanos()) {
            throw new AcessoCatequeseNegadoException("Permissão insuficiente para gerenciar planos de catequese.");
        }
    }

    private static PlanoView paraView(PlanoCatequese p, Map<UUID, String> unidades) {
        String nomeUnidade = p.unidadeTerritorialId() == null
                ? "Âmbito Paroquial"
                : unidades.getOrDefault(p.unidadeTerritorialId(), "Comunidade");
        return new PlanoView(
                p.id(), p.anoReferencia(), p.unidadeTerritorialId(), nomeUnidade, p.titulo(),
                p.diretrizDiocesana(), p.objetivosPastorais(), p.planoFormacaoCatequistas(),
                p.planoEncontrosFamilias(), p.idadeMinimaInfantil(), p.idadeMinimaCrisma(),
                p.idadeMinimaAdultos(), p.status(), p.homologadoPor(), p.homologadoEmUtc());
    }
}
