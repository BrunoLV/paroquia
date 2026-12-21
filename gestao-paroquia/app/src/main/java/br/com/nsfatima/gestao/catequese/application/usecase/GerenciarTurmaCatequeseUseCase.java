package br.com.nsfatima.gestao.catequese.application.usecase;

import br.com.nsfatima.gestao.catequese.application.dto.CatequeseModelos.AlocarCatequistaComando;
import br.com.nsfatima.gestao.catequese.application.dto.CatequeseModelos.CatequistaView;
import br.com.nsfatima.gestao.catequese.application.dto.CatequeseModelos.ResultadoAlocacaoCatequista;
import br.com.nsfatima.gestao.catequese.application.dto.CatequeseModelos.SalvarTurmaComando;
import br.com.nsfatima.gestao.catequese.application.dto.CatequeseModelos.TurmaView;
import br.com.nsfatima.gestao.catequese.application.service.ResolvedorAcessoCatequeseService;
import br.com.nsfatima.gestao.catequese.application.service.ResolvedorAcessoCatequeseService.ContextoAcessoCatequese;
import br.com.nsfatima.gestao.catequese.domain.exception.AcessoCatequeseNegadoException;
import br.com.nsfatima.gestao.catequese.domain.exception.CatequeseDomainException;
import br.com.nsfatima.gestao.catequese.domain.exception.RecursoCatequeseNaoEncontradoException;
import br.com.nsfatima.gestao.catequese.domain.model.ItinerarioCatequetico;
import br.com.nsfatima.gestao.catequese.domain.model.MinistroCatequista;
import br.com.nsfatima.gestao.catequese.domain.model.TurmaCatequese;
import br.com.nsfatima.gestao.catequese.domain.model.TurmaCatequese.CatequistaAlocado;
import br.com.nsfatima.gestao.catequese.domain.policy.PoliticaQualificacaoCatequista;
import br.com.nsfatima.gestao.catequese.domain.policy.PoliticaQualificacaoCatequista.EntradaQualificacao;
import br.com.nsfatima.gestao.catequese.domain.policy.PoliticaQualificacaoCatequista.ResultadoQualificacao;
import br.com.nsfatima.gestao.catequese.domain.port.InscricaoCatequeseRepository;
import br.com.nsfatima.gestao.catequese.domain.port.ItinerarioCatequeticoRepository;
import br.com.nsfatima.gestao.catequese.domain.port.MinistroCatequistaRepository;
import br.com.nsfatima.gestao.catequese.domain.port.TurmaCatequeseRepository;
import br.com.nsfatima.gestao.catequese.domain.type.StatusInscricaoCatequese;
import br.com.nsfatima.gestao.fiel.domain.model.FielResumo;
import br.com.nsfatima.gestao.fiel.domain.repository.ConsultaFielResumoPort;
import br.com.nsfatima.gestao.membro.domain.repository.ConsultaIdoneidadeCatequistaPort;
import br.com.nsfatima.gestao.membro.domain.repository.ConsultaIdoneidadeCatequistaPort.IdoneidadeCatequistaSnapshot;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Caso de uso de gestão de turmas de catequese e alocação de catequistas qualificados. */
@Service
public class GerenciarTurmaCatequeseUseCase {

    private final TurmaCatequeseRepository turmaRepository;
    private final ItinerarioCatequeticoRepository itinerarioRepository;
    private final MinistroCatequistaRepository ministroRepository;
    private final InscricaoCatequeseRepository inscricaoRepository;
    private final ConsultaIdoneidadeCatequistaPort consultaIdoneidade;
    private final ConsultaFielResumoPort consultaFiel;
    private final ResolvedorAcessoCatequeseService acessoService;
    private final PoliticaQualificacaoCatequista politicaQualificacao = new PoliticaQualificacaoCatequista();

    public GerenciarTurmaCatequeseUseCase(
            TurmaCatequeseRepository turmaRepository,
            ItinerarioCatequeticoRepository itinerarioRepository,
            MinistroCatequistaRepository ministroRepository,
            InscricaoCatequeseRepository inscricaoRepository,
            ConsultaIdoneidadeCatequistaPort consultaIdoneidade,
            ConsultaFielResumoPort consultaFiel,
            ResolvedorAcessoCatequeseService acessoService) {
        this.turmaRepository = turmaRepository;
        this.itinerarioRepository = itinerarioRepository;
        this.ministroRepository = ministroRepository;
        this.inscricaoRepository = inscricaoRepository;
        this.consultaIdoneidade = consultaIdoneidade;
        this.consultaFiel = consultaFiel;
        this.acessoService = acessoService;
    }

    @Transactional(readOnly = true)
    public List<TurmaView> listar() {
        ContextoAcessoCatequese ctx = acessoService.resolverObrigatorio();
        List<TurmaCatequese> todas = turmaRepository.listarTodas().stream()
                .filter(t -> ctx.decisao().podeVisualizarTurma(t.id()))
                .toList();
        return montarViews(todas);
    }

    @Transactional(readOnly = true)
    public TurmaView buscarPorId(UUID id) {
        ContextoAcessoCatequese ctx = acessoService.resolverObrigatorio();
        if (!ctx.decisao().podeVisualizarTurma(id)) {
            throw new AcessoCatequeseNegadoException("Acesso negado à turma solicitada.");
        }
        return montarViews(List.of(buscarOuFalhar(id))).getFirst();
    }

    @Transactional
    public TurmaView criar(SalvarTurmaComando cmd) {
        exigirGestao();
        if (turmaRepository.existePorCodigo(cmd.codigo().trim())) {
            throw new CatequeseDomainException("Já existe turma com o código informado.");
        }
        TurmaCatequese nova = new TurmaCatequese(
                UUID.randomUUID(), cmd.planoCatequeseId(), cmd.itinerarioId(), cmd.etapaItinerarioId(),
                cmd.unidadeTerritorialId(), cmd.organizacaoId(), cmd.localId(), cmd.codigo(), cmd.nome(),
                cmd.modalidade(), cmd.modeloItinerario(), cmd.diaSemana(), cmd.horarioInicio(), cmd.horarioFim(),
                cmd.dataInicio(), cmd.dataFimPrevista(), cmd.capacidadeVagas(), cmd.status(), List.of());
        return montarViews(List.of(turmaRepository.salvar(nova))).getFirst();
    }

    @Transactional
    public TurmaView atualizar(UUID id, SalvarTurmaComando cmd) {
        exigirGestao();
        TurmaCatequese atual = buscarOuFalhar(id);
        if (!atual.codigo().equalsIgnoreCase(cmd.codigo().trim())
                && turmaRepository.existePorCodigo(cmd.codigo().trim())) {
            throw new CatequeseDomainException("Já existe outra turma com o código informado.");
        }
        TurmaCatequese atualizada = new TurmaCatequese(
                atual.id(), cmd.planoCatequeseId(), cmd.itinerarioId(), cmd.etapaItinerarioId(),
                cmd.unidadeTerritorialId(), cmd.organizacaoId(), cmd.localId(), cmd.codigo(), cmd.nome(),
                cmd.modalidade(), cmd.modeloItinerario(), cmd.diaSemana(), cmd.horarioInicio(), cmd.horarioFim(),
                cmd.dataInicio(), cmd.dataFimPrevista(), cmd.capacidadeVagas(), cmd.status(), atual.catequistas());
        return montarViews(List.of(turmaRepository.salvar(atualizada))).getFirst();
    }

    @Transactional
    public ResultadoAlocacaoCatequista alocarCatequista(UUID turmaId, AlocarCatequistaComando cmd) {
        exigirGestao();
        TurmaCatequese turma = buscarOuFalhar(turmaId);
        if (turma.possuiCatequista(cmd.fielId())) {
            throw new CatequeseDomainException("Este catequista já está alocado nesta turma.");
        }
        LocalDate hoje = LocalDate.now();
        Optional<MinistroCatequista> ministroOpt = ministroRepository.buscarPorFielId(cmd.fielId())
                .filter(MinistroCatequista::ativo);
        Optional<IdoneidadeCatequistaSnapshot> vinculoOpt = consultaIdoneidade.buscarVinculoAtivo(
                cmd.fielId(), turma.organizacaoId());

        ResultadoQualificacao resultado = politicaQualificacao.validar(new EntradaQualificacao(
                turma.modalidade(),
                ministroOpt.isPresent(),
                vinculoOpt.isPresent(),
                ministroOpt.map(m -> m.termoVigenteEm(hoje)).orElse(false),
                vinculoOpt.map(v -> v.termoVigenteEm(hoje)).orElse(false),
                hoje));

        List<CatequistaAlocado> novaLista = new ArrayList<>(turma.catequistas());
        novaLista.add(new CatequistaAlocado(
                UUID.randomUUID(), turma.id(), cmd.fielId(), resultado.qualificacao(),
                cmd.papelNaTurma() == null || cmd.papelNaTurma().isBlank() ? "CATEQUISTA" : cmd.papelNaTurma()));
        TurmaCatequese salva = turmaRepository.salvar(new TurmaCatequese(
                turma.id(), turma.planoCatequeseId(), turma.itinerarioId(), turma.etapaItinerarioId(),
                turma.unidadeTerritorialId(), turma.organizacaoId(), turma.localId(), turma.codigo(), turma.nome(),
                turma.modalidade(), turma.modeloItinerario(), turma.diaSemana(), turma.horarioInicio(),
                turma.horarioFim(), turma.dataInicio(), turma.dataFimPrevista(), turma.capacidadeVagas(),
                turma.status(), novaLista));
        return new ResultadoAlocacaoCatequista(montarViews(List.of(salva)).getFirst(), resultado.alerta());
    }

    @Transactional
    public TurmaView removerCatequista(UUID turmaId, UUID fielId) {
        exigirGestao();
        TurmaCatequese turma = buscarOuFalhar(turmaId);
        List<CatequistaAlocado> restantes = turma.catequistas().stream()
                .filter(c -> !c.fielId().equals(fielId))
                .toList();
        TurmaCatequese salva = turmaRepository.salvar(new TurmaCatequese(
                turma.id(), turma.planoCatequeseId(), turma.itinerarioId(), turma.etapaItinerarioId(),
                turma.unidadeTerritorialId(), turma.organizacaoId(), turma.localId(), turma.codigo(), turma.nome(),
                turma.modalidade(), turma.modeloItinerario(), turma.diaSemana(), turma.horarioInicio(),
                turma.horarioFim(), turma.dataInicio(), turma.dataFimPrevista(), turma.capacidadeVagas(),
                turma.status(), restantes));
        return montarViews(List.of(salva)).getFirst();
    }

    private List<TurmaView> montarViews(List<TurmaCatequese> turmas) {
        if (turmas.isEmpty()) {
            return List.of();
        }
        Map<UUID, String> unidades = acessoService.mapaNomesUnidades();
        Map<UUID, String> itinerarios = itinerarioRepository.listarTodos().stream()
                .collect(Collectors.toMap(ItinerarioCatequetico::id, ItinerarioCatequetico::nome));
        Set<UUID> fielIds = turmas.stream()
                .flatMap(t -> t.catequistas().stream())
                .map(CatequistaAlocado::fielId)
                .collect(Collectors.toSet());
        Map<UUID, FielResumo> fieis = fielIds.isEmpty() ? Map.of() : consultaFiel.buscarPorIds(fielIds);
        Map<UUID, Long> contagemAtivos = inscricaoRepository.listarTodas().stream()
                .filter(i -> i.turmaId() != null
                        && i.status() != StatusInscricaoCatequese.DESLIGADA
                        && i.status() != StatusInscricaoCatequese.TRANSFERIDA_TURMA)
                .collect(Collectors.groupingBy(i -> i.turmaId(), Collectors.counting()));

        return turmas.stream()
                .map(t -> new TurmaView(
                        t.id(), t.planoCatequeseId(), t.itinerarioId(),
                        t.itinerarioId() == null ? null : itinerarios.get(t.itinerarioId()),
                        t.etapaItinerarioId(), t.semItinerarioVinculado(),
                        t.unidadeTerritorialId(), unidades.getOrDefault(t.unidadeTerritorialId(), "Comunidade"),
                        t.organizacaoId(), t.localId(), t.codigo(), t.nome(), t.modalidade(), t.modeloItinerario(),
                        t.diaSemana(), t.horarioInicio(), t.horarioFim(), t.dataInicio(), t.dataFimPrevista(),
                        t.capacidadeVagas(), contagemAtivos.getOrDefault(t.id(), 0L), t.status(),
                        t.catequistas().stream()
                                .map(c -> new CatequistaView(
                                        c.id(), c.fielId(),
                                        fieis.containsKey(c.fielId()) ? fieis.get(c.fielId()).nome() : "Catequista",
                                        c.qualificacao(), c.papelNaTurma()))
                                .toList()))
                .toList();
    }

    private TurmaCatequese buscarOuFalhar(UUID id) {
        return turmaRepository.buscarPorId(id)
                .orElseThrow(() -> new RecursoCatequeseNaoEncontradoException("Turma de catequese não encontrada."));
    }

    private void exigirGestao() {
        if (!acessoService.resolverObrigatorio().decisao().podeGerenciarTurmas()) {
            throw new AcessoCatequeseNegadoException("Permissão insuficiente para gerenciar turmas de catequese.");
        }
    }
}
