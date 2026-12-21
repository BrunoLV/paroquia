package br.com.nsfatima.gestao.catequese.application.usecase;

import br.com.nsfatima.gestao.calendario.domain.port.AgendamentoEventoPastoralPort;
import br.com.nsfatima.gestao.calendario.domain.port.AgendamentoEventoPastoralPort.CategoriaAgendamentoPastoral;
import br.com.nsfatima.gestao.calendario.domain.port.AgendamentoEventoPastoralPort.CriarEventoPastoralComando;
import br.com.nsfatima.gestao.calendario.domain.port.AgendamentoEventoPastoralPort.ResultadoAgendamentoPastoral;
import br.com.nsfatima.gestao.catequese.application.dto.CatequeseModelos.AgendarCelebracaoComando;
import br.com.nsfatima.gestao.catequese.application.dto.CatequeseModelos.CelebracaoView;
import br.com.nsfatima.gestao.catequese.application.dto.CatequeseModelos.ParticipanteCelebracaoInput;
import br.com.nsfatima.gestao.catequese.application.dto.CatequeseModelos.ParticipanteCelebracaoView;
import br.com.nsfatima.gestao.catequese.application.dto.CatequeseModelos.ResultadoGeracaoRascunhos;
import br.com.nsfatima.gestao.catequese.application.service.ResolvedorAcessoCatequeseService;
import br.com.nsfatima.gestao.catequese.application.service.ResolvedorAcessoCatequeseService.ContextoAcessoCatequese;
import br.com.nsfatima.gestao.catequese.domain.exception.AcessoCatequeseNegadoException;
import br.com.nsfatima.gestao.catequese.domain.exception.CatequeseDomainException;
import br.com.nsfatima.gestao.catequese.domain.exception.RecursoCatequeseNaoEncontradoException;
import br.com.nsfatima.gestao.catequese.domain.model.AgendamentoCelebracaoCatequese;
import br.com.nsfatima.gestao.catequese.domain.model.AgendamentoCelebracaoCatequese.ParticipanteCelebracao;
import br.com.nsfatima.gestao.catequese.domain.model.InscricaoCatequese;
import br.com.nsfatima.gestao.catequese.domain.model.TurmaCatequese;
import br.com.nsfatima.gestao.catequese.domain.policy.PoliticaElegibilidadeCelebracaoCatequese;
import br.com.nsfatima.gestao.catequese.domain.port.CelebracaoCatequeseRepository;
import br.com.nsfatima.gestao.catequese.domain.port.InscricaoCatequeseRepository;
import br.com.nsfatima.gestao.catequese.domain.port.TurmaCatequeseRepository;
import br.com.nsfatima.gestao.catequese.domain.type.StatusCelebracaoCatequese;
import br.com.nsfatima.gestao.catequese.domain.type.TipoCelebracaoCatequese;
import br.com.nsfatima.gestao.fiel.domain.model.FielResumo;
import br.com.nsfatima.gestao.fiel.domain.repository.ConsultaFielResumoPort;
import br.com.nsfatima.gestao.sacramento.domain.port.CriacaoRascunhoAssentoPort;
import br.com.nsfatima.gestao.sacramento.domain.port.CriacaoRascunhoAssentoPort.CriarRascunhoAssentoComando;
import br.com.nsfatima.gestao.sacramento.domain.port.CriacaoRascunhoAssentoPort.TipoAssentoCatequese;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Gerencia agendamento de sacramentos e ritos catecumenais com sincronização no calendário oficial
 * e geração assistida de rascunhos ({@code DRAFT}) no módulo {@code sacramento} para Batismo/Confirmação.
 */
@Service
public class GerenciarCelebracaoCatequeseUseCase {

    private static final ZoneId FUSO_PAROQUIA = ZoneId.of("America/Sao_Paulo");

    private final CelebracaoCatequeseRepository celebracaoRepository;
    private final TurmaCatequeseRepository turmaRepository;
    private final InscricaoCatequeseRepository inscricaoRepository;
    private final ConsultaFielResumoPort consultaFiel;
    private final AgendamentoEventoPastoralPort agendamentoCalendario;
    private final CriacaoRascunhoAssentoPort criacaoRascunhoAssento;
    private final ResolvedorAcessoCatequeseService acessoService;
    private final PoliticaElegibilidadeCelebracaoCatequese politica = new PoliticaElegibilidadeCelebracaoCatequese();

    public GerenciarCelebracaoCatequeseUseCase(
            CelebracaoCatequeseRepository celebracaoRepository,
            TurmaCatequeseRepository turmaRepository,
            InscricaoCatequeseRepository inscricaoRepository,
            ConsultaFielResumoPort consultaFiel,
            AgendamentoEventoPastoralPort agendamentoCalendario,
            CriacaoRascunhoAssentoPort criacaoRascunhoAssento,
            ResolvedorAcessoCatequeseService acessoService) {
        this.celebracaoRepository = celebracaoRepository;
        this.turmaRepository = turmaRepository;
        this.inscricaoRepository = inscricaoRepository;
        this.consultaFiel = consultaFiel;
        this.agendamentoCalendario = agendamentoCalendario;
        this.criacaoRascunhoAssento = criacaoRascunhoAssento;
        this.acessoService = acessoService;
    }

    @Transactional(readOnly = true)
    public List<CelebracaoView> listar(UUID turmaId) {
        ContextoAcessoCatequese ctx = acessoService.resolverObrigatorio();
        List<AgendamentoCelebracaoCatequese> base = turmaId != null
                ? celebracaoRepository.listarPorTurma(turmaId)
                : celebracaoRepository.listarTodas();
        List<AgendamentoCelebracaoCatequese> filtradas = base.stream()
                .filter(c -> ctx.decisao().podeVisualizarTurma(c.turmaId()))
                .toList();
        return montarViews(filtradas);
    }

    @Transactional
    public CelebracaoView agendar(AgendarCelebracaoComando cmd) {
        ContextoAcessoCatequese ctx = acessoService.resolverObrigatorio();
        if (!ctx.decisao().podeGerenciarCelebracoes()) {
            throw new AcessoCatequeseNegadoException("Permissão insuficiente para agendar celebrações.");
        }
        TurmaCatequese turma = turmaRepository.buscarPorId(cmd.turmaId())
                .orElseThrow(() -> new RecursoCatequeseNaoEncontradoException("Turma não encontrada."));
        UUID agendamentoId = UUID.randomUUID();
        List<ParticipanteCelebracao> participantes = validarParticipantes(agendamentoId, cmd);
        UUID localEfetivo = cmd.localId() != null ? cmd.localId() : turma.localId();
        List<UUID> ativos = cmd.ativoIds() == null ? List.of() : List.copyOf(cmd.ativoIds());

        ResultadoAgendamentoPastoral res = agendamentoCalendario.agendar(new CriarEventoPastoralComando(
                "catequese-celebracao-" + agendamentoId,
                cmd.titulo().trim(),
                cmd.observacoesLiturgicas(),
                CategoriaAgendamentoPastoral.SACRAMENTAL,
                turma.organizacaoId(),
                localEfetivo,
                localEfetivo != null ? List.of(localEfetivo) : List.of(),
                ativos,
                cmd.unidadeTerritorialId(),
                cmd.dataHoraInicioUtc(),
                cmd.dataHoraFimUtc(),
                "Celebração/rito da turma de catequese " + turma.codigo()));

        AgendamentoCelebracaoCatequese nova = new AgendamentoCelebracaoCatequese(
                agendamentoId, turma.id(), cmd.tipoCelebracao(), cmd.titulo(),
                cmd.dataHoraInicioUtc(), cmd.dataHoraFimUtc(), cmd.unidadeTerritorialId(),
                localEfetivo, ativos, cmd.ministroClerigoId(), res.eventoCalendarioId(),
                cmd.observacoesLiturgicas(), StatusCelebracaoCatequese.PLANEJADA, participantes);
        return montarViews(List.of(celebracaoRepository.salvar(nova))).getFirst();
    }

    @Transactional
    public CelebracaoView atualizarStatus(UUID id, StatusCelebracaoCatequese novoStatus) {
        ContextoAcessoCatequese ctx = acessoService.resolverObrigatorio();
        if (!ctx.decisao().podeGerenciarCelebracoes()) {
            throw new AcessoCatequeseNegadoException("Permissão insuficiente para atualizar celebração.");
        }
        AgendamentoCelebracaoCatequese atual = buscarOuFalhar(id);
        if (novoStatus == StatusCelebracaoCatequese.CANCELADA && atual.eventoCalendarioId() != null) {
            agendamentoCalendario.cancelar(atual.eventoCalendarioId(), "Celebração de catequese cancelada.");
        }
        return montarViews(List.of(celebracaoRepository.salvar(atual.comStatus(novoStatus)))).getFirst();
    }

    @Transactional
    public ResultadoGeracaoRascunhos gerarRascunhosSacramentos(UUID agendamentoId) {
        ContextoAcessoCatequese ctx = acessoService.resolverObrigatorio();
        if (!ctx.decisao().podeGerarRascunhosSacramentos()) {
            throw new AcessoCatequeseNegadoException(
                    "Apenas Pároco ou Secretaria Paroquial pode gerar rascunhos no livro de Sacramentos.");
        }
        AgendamentoCelebracaoCatequese celebracao = buscarOuFalhar(agendamentoId);
        if (!politica.permiteGerarRascunhoAssento(celebracao.tipoCelebracao())) {
            throw new CatequeseDomainException(
                    "Somente Batismo e Confirmação geram rascunhos no módulo Sacramentos (Cân. 535).");
        }
        TipoAssentoCatequese tipoAssento = celebracao.tipoCelebracao() == TipoCelebracaoCatequese.BATISMO
                ? TipoAssentoCatequese.BATISMO
                : TipoAssentoCatequese.CONFIRMACAO;
        LocalDateTime dataLocal = LocalDateTime.ofInstant(celebracao.dataHoraInicioUtc(), FUSO_PAROQUIA);
        Map<UUID, String> unidades = acessoService.mapaNomesUnidades();
        String localNome = unidades.getOrDefault(celebracao.unidadeTerritorialId(), "Paróquia");

        List<ParticipanteCelebracao> atualizados = new ArrayList<>();
        List<UUID> gerados = new ArrayList<>();

        for (ParticipanteCelebracao p : celebracao.participantes()) {
            if (p.assentoSacramentalId() != null) {
                atualizados.add(p);
                continue;
            }
            InscricaoCatequese inscricao = inscricaoRepository.buscarPorId(p.inscricaoId())
                    .orElseThrow(() -> new RecursoCatequeseNaoEncontradoException("Inscrição não encontrada."));
            String nomeFiel = consultaFiel.buscarPorId(inscricao.catequizandoFielId())
                    .map(FielResumo::nome)
                    .orElse("Catequizando");
            UUID assentoId = criacaoRascunhoAssento.criarRascunho(new CriarRascunhoAssentoComando(
                    tipoAssento, inscricao.catequizandoFielId(), nomeFiel, dataLocal,
                    localNome, p.padrinhoNome(), celebracao.ministroClerigoId()));
            atualizados.add(p.vincularAssento(assentoId));
            gerados.add(assentoId);
        }

        celebracaoRepository.salvar(new AgendamentoCelebracaoCatequese(
                celebracao.id(), celebracao.turmaId(), celebracao.tipoCelebracao(), celebracao.titulo(),
                celebracao.dataHoraInicioUtc(), celebracao.dataHoraFimUtc(), celebracao.unidadeTerritorialId(),
                celebracao.localId(), celebracao.ativoIds(), celebracao.ministroClerigoId(),
                celebracao.eventoCalendarioId(), celebracao.observacoesLiturgicas(),
                celebracao.status(), atualizados));
        return new ResultadoGeracaoRascunhos(agendamentoId, gerados.size(), gerados);
    }

    private List<ParticipanteCelebracao> validarParticipantes(UUID agendamentoId, AgendarCelebracaoComando cmd) {
        if (cmd.participantes() == null || cmd.participantes().isEmpty()) {
            return List.of();
        }
        List<ParticipanteCelebracao> lista = new ArrayList<>();
        for (ParticipanteCelebracaoInput input : cmd.participantes()) {
            InscricaoCatequese inscricao = inscricaoRepository.buscarPorId(input.inscricaoId())
                    .orElseThrow(() -> new RecursoCatequeseNaoEncontradoException("Inscrição não encontrada."));
            politica.validarParticipante(
                    cmd.tipoCelebracao(),
                    inscricao.batismoPrevio().jaBatizado(),
                    inscricao.batismoPrevio().jaCrismado(),
                    inscricao.status());
            lista.add(new ParticipanteCelebracao(
                    UUID.randomUUID(), agendamentoId, input.inscricaoId(),
                    input.padrinhoNome(), input.padrinhoConfirmado(), input.presenteNaCelebracao(), null));
        }
        return lista;
    }

    private AgendamentoCelebracaoCatequese buscarOuFalhar(UUID id) {
        return celebracaoRepository.buscarPorId(id)
                .orElseThrow(() -> new RecursoCatequeseNaoEncontradoException("Celebração não encontrada."));
    }

    private List<CelebracaoView> montarViews(List<AgendamentoCelebracaoCatequese> celebracoes) {
        if (celebracoes.isEmpty()) {
            return List.of();
        }
        Map<UUID, String> turmas = turmaRepository.listarTodas().stream()
                .collect(Collectors.toMap(TurmaCatequese::id, TurmaCatequese::nome));
        Map<UUID, String> unidades = acessoService.mapaNomesUnidades();
        Map<UUID, InscricaoCatequese> inscricoes = inscricaoRepository.listarTodas().stream()
                .collect(Collectors.toMap(InscricaoCatequese::id, i -> i));
        Set<UUID> fielIds = celebracoes.stream()
                .flatMap(c -> c.participantes().stream())
                .map(p -> inscricoes.get(p.inscricaoId()))
                .filter(i -> i != null)
                .map(InscricaoCatequese::catequizandoFielId)
                .collect(Collectors.toSet());
        Map<UUID, FielResumo> fieis = fielIds.isEmpty() ? Map.of() : consultaFiel.buscarPorIds(fielIds);

        return celebracoes.stream()
                .map(c -> new CelebracaoView(
                        c.id(), c.turmaId(), turmas.getOrDefault(c.turmaId(), "Turma"),
                        c.tipoCelebracao(), c.titulo(), c.dataHoraInicioUtc(), c.dataHoraFimUtc(),
                        c.unidadeTerritorialId(), unidades.getOrDefault(c.unidadeTerritorialId(), "Comunidade"),
                        c.localId(), c.ativoIds(), c.ministroClerigoId(), c.eventoCalendarioId(),
                        c.observacoesLiturgicas(), c.status(),
                        politica.permiteGerarRascunhoAssento(c.tipoCelebracao()),
                        c.participantes().stream()
                                .map(p -> {
                                    InscricaoCatequese ins = inscricoes.get(p.inscricaoId());
                                    String nome = ins != null && fieis.containsKey(ins.catequizandoFielId())
                                            ? fieis.get(ins.catequizandoFielId()).nome()
                                            : "Catequizando";
                                    return new ParticipanteCelebracaoView(
                                            p.id(), p.inscricaoId(), nome, p.padrinhoNome(),
                                            p.padrinhoConfirmado(), p.presenteNaCelebracao(),
                                            p.assentoSacramentalId());
                                })
                                .toList()))
                .toList();
    }
}
