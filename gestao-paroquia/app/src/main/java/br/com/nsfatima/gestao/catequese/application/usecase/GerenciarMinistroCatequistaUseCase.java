package br.com.nsfatima.gestao.catequese.application.usecase;

import br.com.nsfatima.gestao.catequese.application.dto.CatequeseModelos.MinistroView;
import br.com.nsfatima.gestao.catequese.application.dto.CatequeseModelos.SalvarMinistroComando;
import br.com.nsfatima.gestao.catequese.application.service.ResolvedorAcessoCatequeseService;
import br.com.nsfatima.gestao.catequese.domain.exception.AcessoCatequeseNegadoException;
import br.com.nsfatima.gestao.catequese.domain.exception.CatequeseDomainException;
import br.com.nsfatima.gestao.catequese.domain.exception.RecursoCatequeseNaoEncontradoException;
import br.com.nsfatima.gestao.catequese.domain.model.MinistroCatequista;
import br.com.nsfatima.gestao.catequese.domain.port.MinistroCatequistaRepository;
import br.com.nsfatima.gestao.fiel.domain.model.FielResumo;
import br.com.nsfatima.gestao.fiel.domain.repository.ConsultaFielResumoPort;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Caso de uso de gestão dos Ministros Catequistas instituídos (Antiquum Ministerium — Cân. 230 §1). */
@Service
public class GerenciarMinistroCatequistaUseCase {

    private final MinistroCatequistaRepository repository;
    private final ConsultaFielResumoPort consultaFiel;
    private final ResolvedorAcessoCatequeseService acessoService;

    public GerenciarMinistroCatequistaUseCase(
            MinistroCatequistaRepository repository,
            ConsultaFielResumoPort consultaFiel,
            ResolvedorAcessoCatequeseService acessoService) {
        this.repository = repository;
        this.consultaFiel = consultaFiel;
        this.acessoService = acessoService;
    }

    @Transactional(readOnly = true)
    public List<MinistroView> listar() {
        acessoService.resolverObrigatorio();
        List<MinistroCatequista> todos = repository.listarTodos();
        Set<UUID> fielIds = todos.stream().map(MinistroCatequista::fielId).collect(Collectors.toSet());
        Map<UUID, FielResumo> fieis = fielIds.isEmpty() ? Map.of() : consultaFiel.buscarPorIds(fielIds);
        LocalDate hoje = LocalDate.now();
        return todos.stream().map(m -> paraView(m, fieis.get(m.fielId()), hoje)).toList();
    }

    @Transactional
    public MinistroView criar(SalvarMinistroComando cmd) {
        exigirGestao();
        if (repository.buscarPorFielId(cmd.fielId()).isPresent()) {
            throw new CatequeseDomainException("Este fiel já possui registro como Ministro Catequista.");
        }
        FielResumo fiel = consultaFiel.buscarPorId(cmd.fielId())
                .orElseThrow(() -> new RecursoCatequeseNaoEncontradoException("Fiel não encontrado."));
        MinistroCatequista novo = new MinistroCatequista(
                UUID.randomUUID(), cmd.fielId(), cmd.dataInstituicao(), cmd.dioceseInstituicao(),
                cmd.referenciaDecreto(), cmd.termoProtecaoMenoresEm(),
                cmd.termoProtecaoMenoresValidoAte(), cmd.ativo());
        return paraView(repository.salvar(novo), fiel, LocalDate.now());
    }

    @Transactional
    public MinistroView atualizar(UUID id, SalvarMinistroComando cmd) {
        exigirGestao();
        MinistroCatequista atual = repository.buscarPorId(id)
                .orElseThrow(() -> new RecursoCatequeseNaoEncontradoException("Ministro catequista não encontrado."));
        FielResumo fiel = consultaFiel.buscarPorId(atual.fielId()).orElse(null);
        MinistroCatequista atualizado = new MinistroCatequista(
                atual.id(), atual.fielId(), cmd.dataInstituicao(), cmd.dioceseInstituicao(),
                cmd.referenciaDecreto(), cmd.termoProtecaoMenoresEm(),
                cmd.termoProtecaoMenoresValidoAte(), cmd.ativo());
        return paraView(repository.salvar(atualizado), fiel, LocalDate.now());
    }

    private void exigirGestao() {
        if (!acessoService.resolverObrigatorio().decisao().podeGerenciarMinistros()) {
            throw new AcessoCatequeseNegadoException("Permissão insuficiente para gerenciar ministros catequistas.");
        }
    }

    private static MinistroView paraView(MinistroCatequista m, FielResumo fiel, LocalDate hoje) {
        return new MinistroView(
                m.id(), m.fielId(), fiel != null ? fiel.nome() : "Fiel", m.dataInstituicao(),
                m.dioceseInstituicao(), m.referenciaDecreto(), m.termoProtecaoMenoresEm(),
                m.termoProtecaoMenoresValidoAte(), m.termoVigenteEm(hoje), m.ativo());
    }
}
