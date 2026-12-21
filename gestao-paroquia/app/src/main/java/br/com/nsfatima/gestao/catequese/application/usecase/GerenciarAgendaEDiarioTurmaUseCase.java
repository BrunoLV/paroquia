package br.com.nsfatima.gestao.catequese.application.usecase;

import br.com.nsfatima.gestao.calendario.domain.port.AgendamentoEventoPastoralPort;
import br.com.nsfatima.gestao.calendario.domain.port.AgendamentoEventoPastoralPort.CategoriaAgendamentoPastoral;
import br.com.nsfatima.gestao.calendario.domain.port.AgendamentoEventoPastoralPort.CriarEventoPastoralComando;
import br.com.nsfatima.gestao.calendario.domain.port.AgendamentoEventoPastoralPort.ResultadoAgendamentoPastoral;
import br.com.nsfatima.gestao.catequese.application.dto.CatequeseModelos.AgendarEncontroComando;
import br.com.nsfatima.gestao.catequese.application.dto.CatequeseModelos.DiarioBordoView;
import br.com.nsfatima.gestao.catequese.application.dto.CatequeseModelos.EncontroView;
import br.com.nsfatima.gestao.catequese.application.dto.CatequeseModelos.PresencaView;
import br.com.nsfatima.gestao.catequese.application.dto.CatequeseModelos.RegistrarDiarioComando;
import br.com.nsfatima.gestao.catequese.application.service.ResolvedorAcessoCatequeseService;
import br.com.nsfatima.gestao.catequese.domain.exception.AcessoCatequeseNegadoException;
import br.com.nsfatima.gestao.catequese.domain.exception.CatequeseDomainException;
import br.com.nsfatima.gestao.catequese.domain.exception.RecursoCatequeseNaoEncontradoException;
import br.com.nsfatima.gestao.catequese.domain.model.DiarioBordoCatequese;
import br.com.nsfatima.gestao.catequese.domain.model.DiarioBordoCatequese.PresencaEncontro;
import br.com.nsfatima.gestao.catequese.domain.model.EncontroTurma;
import br.com.nsfatima.gestao.catequese.domain.model.InscricaoCatequese;
import br.com.nsfatima.gestao.catequese.domain.model.TurmaCatequese;
import br.com.nsfatima.gestao.catequese.domain.port.DiarioBordoCatequeseRepository;
import br.com.nsfatima.gestao.catequese.domain.port.EncontroTurmaRepository;
import br.com.nsfatima.gestao.catequese.domain.port.InscricaoCatequeseRepository;
import br.com.nsfatima.gestao.catequese.domain.port.TurmaCatequeseRepository;
import br.com.nsfatima.gestao.catequese.domain.type.StatusEncontroTurma;
import br.com.nsfatima.gestao.fiel.domain.model.FielResumo;
import br.com.nsfatima.gestao.fiel.domain.repository.ConsultaFielResumoPort;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Gerencia a agenda vinculada da turma (com sincronização automática no módulo {@code calendario}
 * e reserva de locais/ativos) e o diário de bordo pedagógico-pastoral com chamada de presença.
 */
@Service
public class GerenciarAgendaEDiarioTurmaUseCase {

    private static final int MAX_REPETICOES_SEMANAIS = 20;

    private final TurmaCatequeseRepository turmaRepository;
    private final EncontroTurmaRepository encontroRepository;
    private final DiarioBordoCatequeseRepository diarioRepository;
    private final InscricaoCatequeseRepository inscricaoRepository;
    private final ConsultaFielResumoPort consultaFiel;
    private final AgendamentoEventoPastoralPort agendamentoCalendario;
    private final ResolvedorAcessoCatequeseService acessoService;

    public GerenciarAgendaEDiarioTurmaUseCase(
            TurmaCatequeseRepository turmaRepository,
            EncontroTurmaRepository encontroRepository,
            DiarioBordoCatequeseRepository diarioRepository,
            InscricaoCatequeseRepository inscricaoRepository,
            ConsultaFielResumoPort consultaFiel,
            AgendamentoEventoPastoralPort agendamentoCalendario,
            ResolvedorAcessoCatequeseService acessoService) {
        this.turmaRepository = turmaRepository;
        this.encontroRepository = encontroRepository;
        this.diarioRepository = diarioRepository;
        this.inscricaoRepository = inscricaoRepository;
        this.consultaFiel = consultaFiel;
        this.agendamentoCalendario = agendamentoCalendario;
        this.acessoService = acessoService;
    }

    @Transactional(readOnly = true)
    public List<EncontroView> listarAgenda(UUID turmaId) {
        exigirVisualizacao(turmaId);
        return encontroRepository.listarPorTurma(turmaId).stream()
                .map(e -> paraEncontroView(e, null, null))
                .toList();
    }

    @Transactional
    public List<EncontroView> agendarEncontros(UUID turmaId, AgendarEncontroComando cmd) {
        exigirGestaoTurma(turmaId);
        TurmaCatequese turma = buscarTurmaOuFalhar(turmaId);
        int repeticoes = Math.max(1, cmd.repeticoesSemanais());
        if (repeticoes > MAX_REPETICOES_SEMANAIS) {
            throw new CatequeseDomainException("Máximo de 20 encontros semanais por operação.");
        }
        UUID localEfetivo = cmd.localId() != null ? cmd.localId() : turma.localId();
        List<UUID> ativos = cmd.ativoIds() == null ? List.of() : List.copyOf(cmd.ativoIds());
        List<EncontroView> criados = new ArrayList<>();

        for (int i = 0; i < repeticoes; i++) {
            Duration deslocamento = Duration.ofDays(7L * i);
            Instant inicio = cmd.dataHoraInicioUtc().plus(deslocamento);
            Instant fim = cmd.dataHoraFimUtc().plus(deslocamento);
            String titulo = repeticoes == 1
                    ? cmd.titulo().trim()
                    : cmd.titulo().trim() + " (#" + (i + 1) + ")";
            UUID encontroId = UUID.randomUUID();
            ResultadoAgendamentoPastoral res = agendamentoCalendario.agendar(new CriarEventoPastoralComando(
                    "catequese-encontro-" + encontroId,
                    titulo,
                    cmd.descricao(),
                    CategoriaAgendamentoPastoral.FORMATIVO,
                    turma.organizacaoId(),
                    localEfetivo,
                    localEfetivo != null ? List.of(localEfetivo) : List.of(),
                    ativos,
                    turma.unidadeTerritorialId(),
                    inicio,
                    fim,
                    "Agenda vinculada da turma de catequese " + turma.codigo()));
            EncontroTurma salvo = encontroRepository.salvar(new EncontroTurma(
                    encontroId, turma.id(), cmd.tipoEventoTurma(), titulo, cmd.descricao(),
                    inicio, fim, localEfetivo, ativos, res.eventoCalendarioId(),
                    cmd.encontroConteudoId(), StatusEncontroTurma.AGENDADO));
            criados.add(paraEncontroView(salvo, res.status(), res.mensagem()));
        }
        return criados;
    }

    @Transactional
    public EncontroView cancelarEncontro(UUID encontroId, String motivo) {
        EncontroTurma encontro = encontroRepository.buscarPorId(encontroId)
                .orElseThrow(() -> new RecursoCatequeseNaoEncontradoException("Encontro não encontrado."));
        exigirGestaoTurma(encontro.turmaId());
        if (encontro.eventoCalendarioId() != null) {
            agendamentoCalendario.cancelar(encontro.eventoCalendarioId(), motivo);
        }
        return paraEncontroView(encontroRepository.salvar(encontro.cancelar()), null, "Encontro cancelado.");
    }

    @Transactional(readOnly = true)
    public List<DiarioBordoView> listarDiario(UUID turmaId) {
        exigirVisualizacao(turmaId);
        List<DiarioBordoCatequese> registros = diarioRepository.listarPorTurma(turmaId);
        Map<UUID, String> nomesPorInscricao = mapearNomesPorInscricao(turmaId);
        return registros.stream().map(d -> paraDiarioView(d, nomesPorInscricao)).toList();
    }

    @Transactional
    public DiarioBordoView registrarDiario(UUID turmaId, RegistrarDiarioComando cmd) {
        exigirGestaoTurma(turmaId);
        buscarTurmaOuFalhar(turmaId);
        UUID diarioId = UUID.randomUUID();
        List<PresencaEncontro> presencas = (cmd.presencas() == null ? List.<PresencaEncontro>of()
                : cmd.presencas().stream()
                        .map(p -> new PresencaEncontro(UUID.randomUUID(), diarioId, p.inscricaoId(),
                                p.statusPresenca()))
                        .toList());

        DiarioBordoCatequese novo = new DiarioBordoCatequese(
                diarioId, turmaId, cmd.encontroTurmaId(), cmd.dataAtividade(),
                cmd.tituloAtividade(), cmd.resumoAtividades(), cmd.materiaisUtilizados(),
                cmd.encaminhamentosProximoEncontro(), cmd.observacoesPastorais(),
                cmd.conteudosTrabalhados(), presencas);
        DiarioBordoCatequese salvo = diarioRepository.salvar(novo);

        if (cmd.encontroTurmaId() != null) {
            encontroRepository.buscarPorId(cmd.encontroTurmaId())
                    .filter(e -> e.turmaId().equals(turmaId) && e.status() == StatusEncontroTurma.AGENDADO)
                    .ifPresent(e -> encontroRepository.salvar(e.marcarRealizado()));
        }
        return paraDiarioView(salvo, mapearNomesPorInscricao(turmaId));
    }

    private TurmaCatequese buscarTurmaOuFalhar(UUID turmaId) {
        return turmaRepository.buscarPorId(turmaId)
                .orElseThrow(() -> new RecursoCatequeseNaoEncontradoException("Turma de catequese não encontrada."));
    }

    private void exigirVisualizacao(UUID turmaId) {
        if (!acessoService.resolverObrigatorio().decisao().podeVisualizarTurma(turmaId)) {
            throw new AcessoCatequeseNegadoException("Acesso negado à agenda/diário desta turma.");
        }
    }

    private void exigirGestaoTurma(UUID turmaId) {
        if (!acessoService.resolverObrigatorio().decisao().podeGerenciarAgendaEDiario(turmaId)) {
            throw new AcessoCatequeseNegadoException("Permissão insuficiente para editar agenda/diário desta turma.");
        }
    }

    private Map<UUID, String> mapearNomesPorInscricao(UUID turmaId) {
        List<InscricaoCatequese> inscricoes = inscricaoRepository.listarPorTurma(turmaId);
        Set<UUID> fielIds = inscricoes.stream()
                .map(InscricaoCatequese::catequizandoFielId)
                .collect(Collectors.toSet());
        Map<UUID, FielResumo> fieis = fielIds.isEmpty() ? Map.of() : consultaFiel.buscarPorIds(fielIds);
        return inscricoes.stream()
                .collect(Collectors.toMap(
                        InscricaoCatequese::id,
                        i -> fieis.containsKey(i.catequizandoFielId())
                                ? fieis.get(i.catequizandoFielId()).nome()
                                : "Catequizando",
                        (a, b) -> a));
    }

    private static EncontroView paraEncontroView(
            EncontroTurma e,
            AgendamentoEventoPastoralPort.StatusResultadoAgendamento statusCal,
            String msgCal) {
        return new EncontroView(
                e.id(), e.turmaId(), e.tipoEventoTurma(), e.titulo(), e.descricao(),
                e.dataHoraInicioUtc(), e.dataHoraFimUtc(), e.localId(), e.ativoIds(),
                e.eventoCalendarioId(), e.encontroConteudoId(), e.status(), statusCal, msgCal);
    }

    private static DiarioBordoView paraDiarioView(DiarioBordoCatequese d, Map<UUID, String> nomesPorInscricao) {
        return new DiarioBordoView(
                d.id(), d.turmaId(), d.encontroTurmaId(), d.dataAtividade(), d.tituloAtividade(),
                d.resumoAtividades(), d.materiaisUtilizados(), d.encaminhamentosProximoEncontro(),
                d.observacoesPastorais(), d.conteudosTrabalhados(),
                d.presencas().stream()
                        .map(p -> new PresencaView(
                                p.inscricaoId(),
                                nomesPorInscricao.getOrDefault(p.inscricaoId(), "Catequizando"),
                                p.statusPresenca()))
                        .toList());
    }
}
