package br.com.nsfatima.gestao.catequese.application.usecase;

import br.com.nsfatima.gestao.catequese.application.dto.CatequeseModelos.SalvarItinerarioComando;
import br.com.nsfatima.gestao.catequese.application.service.ResolvedorAcessoCatequeseService;
import br.com.nsfatima.gestao.catequese.domain.exception.AcessoCatequeseNegadoException;
import br.com.nsfatima.gestao.catequese.domain.exception.CatequeseDomainException;
import br.com.nsfatima.gestao.catequese.domain.exception.RecursoCatequeseNaoEncontradoException;
import br.com.nsfatima.gestao.catequese.domain.model.ItinerarioCatequetico;
import br.com.nsfatima.gestao.catequese.domain.model.ItinerarioCatequetico.EncontroConteudo;
import br.com.nsfatima.gestao.catequese.domain.model.ItinerarioCatequetico.EtapaItinerario;
import br.com.nsfatima.gestao.catequese.domain.model.ItinerarioCatequetico.MaterialDidaticoItinerario;
import br.com.nsfatima.gestao.catequese.domain.port.ItinerarioCatequeticoRepository;
import java.util.List;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Caso de uso de gestão do catálogo de itinerários, etapas, conteúdos e materiais impressos. */
@Service
public class GerenciarItinerarioCatequeticoUseCase {

    private final ItinerarioCatequeticoRepository repository;
    private final ResolvedorAcessoCatequeseService acessoService;

    public GerenciarItinerarioCatequeticoUseCase(
            ItinerarioCatequeticoRepository repository,
            ResolvedorAcessoCatequeseService acessoService) {
        this.repository = repository;
        this.acessoService = acessoService;
    }

    @Transactional(readOnly = true)
    public List<ItinerarioCatequetico> listar() {
        acessoService.resolverObrigatorio();
        return repository.listarTodos();
    }

    @Transactional(readOnly = true)
    public ItinerarioCatequetico buscarPorId(UUID id) {
        acessoService.resolverObrigatorio();
        return buscarOuFalhar(id);
    }

    @Transactional
    public ItinerarioCatequetico criar(SalvarItinerarioComando cmd) {
        exigirGestao();
        if (repository.existePorCodigo(cmd.codigo().trim())) {
            throw new CatequeseDomainException("Já existe itinerário com o código informado.");
        }
        UUID id = UUID.randomUUID();
        return repository.salvar(montarAgregado(id, cmd));
    }

    @Transactional
    public ItinerarioCatequetico atualizar(UUID id, SalvarItinerarioComando cmd) {
        exigirGestao();
        ItinerarioCatequetico atual = buscarOuFalhar(id);
        if (!atual.codigo().equalsIgnoreCase(cmd.codigo().trim()) && repository.existePorCodigo(cmd.codigo().trim())) {
            throw new CatequeseDomainException("Já existe outro itinerário com o código informado.");
        }
        return repository.salvar(montarAgregado(id, cmd));
    }

    private ItinerarioCatequetico buscarOuFalhar(UUID id) {
        return repository.buscarPorId(id)
                .orElseThrow(() -> new RecursoCatequeseNaoEncontradoException(
                        "Itinerário catequético não encontrado."));
    }

    private void exigirGestao() {
        if (!acessoService.resolverObrigatorio().decisao().podeGerenciarItinerarios()) {
            throw new AcessoCatequeseNegadoException("Permissão insuficiente para gerenciar itinerários.");
        }
    }

    private static ItinerarioCatequetico montarAgregado(UUID itinerarioId, SalvarItinerarioComando cmd) {
        List<EtapaItinerario> etapas = (cmd.etapas() == null ? List.<EtapaItinerario>of() : cmd.etapas()).stream()
                .map(etapa -> {
                    UUID etapaId = etapa.id() != null ? etapa.id() : UUID.randomUUID();
                    List<EncontroConteudo> conteudos = etapa.conteudos().stream()
                            .map(c -> new EncontroConteudo(
                                    c.id() != null ? c.id() : UUID.randomUUID(),
                                    etapaId, c.ordem(), c.tema(), c.tempoCatecumenal(), c.tarefaCatequese(),
                                    c.referenciaBiblica(), c.objetivoPastoral(), c.atividadeFamilia(),
                                    c.ritoSugerido()))
                            .toList();
                    return new EtapaItinerario(
                            etapaId, itinerarioId, etapa.ordem(), etapa.nome(), etapa.tempoCatecumenal(),
                            etapa.sacramentosAlvo(), etapa.descricao(), conteudos);
                })
                .toList();

        List<MaterialDidaticoItinerario> materiais =
                (cmd.materiais() == null ? List.<MaterialDidaticoItinerario>of() : cmd.materiais()).stream()
                        .map(m -> new MaterialDidaticoItinerario(
                                m.id() != null ? m.id() : UUID.randomUUID(),
                                itinerarioId, m.etapaId(), m.titulo(), m.editora(), m.autorOrganizador(),
                                m.edicaoIsbn(), m.tipoMaterial(), m.observacao()))
                        .toList();

        return new ItinerarioCatequetico(
                itinerarioId, cmd.codigo(), cmd.nome(), cmd.modalidade(), cmd.modeloItinerario(),
                cmd.descricao(), cmd.ativo(), etapas, materiais);
    }
}
