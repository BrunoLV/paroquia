package br.com.nsfatima.gestao.catequese.application.usecase;

import br.com.nsfatima.gestao.catequese.application.dto.CatequeseModelos.CelebracaoView;
import br.com.nsfatima.gestao.catequese.application.dto.CatequeseModelos.CriarInscricaoComando;
import br.com.nsfatima.gestao.catequese.application.dto.CatequeseModelos.DecidirAdmissaoTardiaComando;
import br.com.nsfatima.gestao.catequese.application.dto.CatequeseModelos.EncontroView;
import br.com.nsfatima.gestao.catequese.application.dto.CatequeseModelos.InscricaoView;
import br.com.nsfatima.gestao.catequese.application.dto.CatequeseModelos.MinhaCatequeseView;
import br.com.nsfatima.gestao.catequese.application.service.ResolvedorAcessoCatequeseService;
import br.com.nsfatima.gestao.catequese.application.service.ResolvedorAcessoCatequeseService.ContextoAcessoCatequese;
import br.com.nsfatima.gestao.catequese.domain.exception.AcessoCatequeseNegadoException;
import br.com.nsfatima.gestao.catequese.domain.exception.CatequeseDomainException;
import br.com.nsfatima.gestao.catequese.domain.exception.RecursoCatequeseNaoEncontradoException;
import br.com.nsfatima.gestao.catequese.domain.model.DiarioBordoCatequese;
import br.com.nsfatima.gestao.catequese.domain.model.DiarioBordoCatequese.PresencaEncontro;
import br.com.nsfatima.gestao.catequese.domain.model.InscricaoCatequese;
import br.com.nsfatima.gestao.catequese.domain.model.InscricaoCatequese.DadosAdmissaoTardia;
import br.com.nsfatima.gestao.catequese.domain.model.InscricaoCatequese.DadosBatismoPrevio;
import br.com.nsfatima.gestao.catequese.domain.model.InscricaoCatequese.DadosResponsavelLegal;
import br.com.nsfatima.gestao.catequese.domain.model.TurmaCatequese;
import br.com.nsfatima.gestao.catequese.domain.policy.AcompanhamentoFrequenciaPolicy;
import br.com.nsfatima.gestao.catequese.domain.policy.AcompanhamentoFrequenciaPolicy.ResumoFrequencia;
import br.com.nsfatima.gestao.catequese.domain.policy.ElegibilidadeInscricaoCatequesePolicy;
import br.com.nsfatima.gestao.catequese.domain.policy.ElegibilidadeInscricaoCatequesePolicy.SacramentosRecebidos;
import br.com.nsfatima.gestao.catequese.domain.type.ModalidadeCatequese;
import br.com.nsfatima.gestao.catequese.domain.port.CelebracaoCatequeseRepository;
import br.com.nsfatima.gestao.catequese.domain.port.DiarioBordoCatequeseRepository;
import br.com.nsfatima.gestao.catequese.domain.port.EncontroTurmaRepository;
import br.com.nsfatima.gestao.catequese.domain.port.InscricaoCatequeseRepository;
import br.com.nsfatima.gestao.catequese.domain.port.TurmaCatequeseRepository;
import br.com.nsfatima.gestao.catequese.domain.type.StatusInscricaoCatequese;
import br.com.nsfatima.gestao.catequese.domain.type.StatusPresencaEncontro;
import br.com.nsfatima.gestao.fiel.domain.model.FielResumo;
import br.com.nsfatima.gestao.fiel.domain.model.SacramentoDeclarado;
import br.com.nsfatima.gestao.fiel.domain.repository.ConsultaFielResumoPort;
import br.com.nsfatima.gestao.fiel.domain.repository.PendenciaSacramentalFielPort;
import br.com.nsfatima.gestao.sacramento.domain.port.ConsultaSacramentosCanonicosFielPort;
import br.com.nsfatima.gestao.sacramento.domain.port.ConsultaSacramentosCanonicosFielPort.SacramentosCanonicos;
import br.com.nsfatima.gestao.support.application.port.out.RegistroConsentimentoPort;
import br.com.nsfatima.gestao.support.application.port.out.RegistroConsentimentoPort.RegistroConsentimentoSecretariaComando;
import br.com.nsfatima.gestao.support.application.port.out.RegistroConsentimentoPort.TipoTitular;
import java.time.Instant;
import java.time.LocalDate;
import java.time.Period;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Gerencia inscrições (sempre ligadas a {@code Fiel}), salvaguarda LGPD Art. 14 § 1º,
 * admissão tardia por discernimento colegiado, acompanhamento de frequência e visão {@code MinhaCatequeseView}.
 */
@Service
public class GerenciarInscricaoCatequeseUseCase {

    private final InscricaoCatequeseRepository inscricaoRepository;
    private final TurmaCatequeseRepository turmaRepository;
    private final EncontroTurmaRepository encontroRepository;
    private final DiarioBordoCatequeseRepository diarioRepository;
    private final CelebracaoCatequeseRepository celebracaoRepository;
    private final ConsultaFielResumoPort consultaFiel;
    private final ConsultaSacramentosCanonicosFielPort consultaSacramentos;
    private final PendenciaSacramentalFielPort pendenciasSacramentais;
    private final RegistroConsentimentoPort registroConsentimento;
    private final ResolvedorAcessoCatequeseService acessoService;
    private final AcompanhamentoFrequenciaPolicy politicaFrequencia = new AcompanhamentoFrequenciaPolicy();
    private final ElegibilidadeInscricaoCatequesePolicy politicaElegibilidade =
            new ElegibilidadeInscricaoCatequesePolicy();

    public GerenciarInscricaoCatequeseUseCase(
            InscricaoCatequeseRepository inscricaoRepository,
            TurmaCatequeseRepository turmaRepository,
            EncontroTurmaRepository encontroRepository,
            DiarioBordoCatequeseRepository diarioRepository,
            CelebracaoCatequeseRepository celebracaoRepository,
            ConsultaFielResumoPort consultaFiel,
            ConsultaSacramentosCanonicosFielPort consultaSacramentos,
            PendenciaSacramentalFielPort pendenciasSacramentais,
            RegistroConsentimentoPort registroConsentimento,
            ResolvedorAcessoCatequeseService acessoService) {
        this.inscricaoRepository = inscricaoRepository;
        this.turmaRepository = turmaRepository;
        this.encontroRepository = encontroRepository;
        this.diarioRepository = diarioRepository;
        this.celebracaoRepository = celebracaoRepository;
        this.consultaFiel = consultaFiel;
        this.consultaSacramentos = consultaSacramentos;
        this.pendenciasSacramentais = pendenciasSacramentais;
        this.registroConsentimento = registroConsentimento;
        this.acessoService = acessoService;
    }

    @Transactional(readOnly = true)
    public List<InscricaoView> listar(UUID turmaId) {
        ContextoAcessoCatequese ctx = acessoService.resolverObrigatorio();
        List<InscricaoCatequese> base = turmaId != null
                ? inscricaoRepository.listarPorTurma(turmaId)
                : inscricaoRepository.listarTodas();
        List<InscricaoCatequese> filtradas = base.stream()
                .filter(i -> ctx.decisao().podeListarVisaoGeral()
                        && (i.turmaId() == null
                                ? ctx.decisao().podeGerenciarInscricoes()
                                : ctx.decisao().podeVisualizarTurma(i.turmaId())))
                .toList();
        return montarViews(filtradas, ctx.decisao().podeVerDadosSensivelResponsavel());
    }

    @Transactional(readOnly = true)
    public MinhaCatequeseView minhaCatequese() {
        ContextoAcessoCatequese ctx = acessoService.resolverObrigatorio();
        if (ctx.fielId() == null) {
            return new MinhaCatequeseView(List.of(), List.of(), List.of());
        }
        List<InscricaoCatequese> minhas = inscricaoRepository.listarPorFiel(ctx.fielId());
        Set<UUID> turmaIds = minhas.stream()
                .map(InscricaoCatequese::turmaId)
                .filter(id -> id != null)
                .collect(Collectors.toSet());
        List<EncontroView> encontros = turmaIds.stream()
                .flatMap(tid -> encontroRepository.listarPorTurma(tid).stream())
                .map(e -> new EncontroView(
                        e.id(), e.turmaId(), e.tipoEventoTurma(), e.titulo(), e.descricao(),
                        e.dataHoraInicioUtc(), e.dataHoraFimUtc(), e.localId(), e.ativoIds(),
                        e.eventoCalendarioId(), e.encontroConteudoId(), e.status(), null, null))
                .sorted(Comparator.comparing(EncontroView::dataHoraInicioUtc))
                .toList();
        Map<UUID, String> turmas = turmaRepository.listarTodas().stream()
                .collect(Collectors.toMap(TurmaCatequese::id, TurmaCatequese::nome));
        Map<UUID, String> unidades = acessoService.mapaNomesUnidades();
        List<CelebracaoView> celebracoes = turmaIds.stream()
                .flatMap(tid -> celebracaoRepository.listarPorTurma(tid).stream())
                .map(c -> new CelebracaoView(
                        c.id(), c.turmaId(), turmas.getOrDefault(c.turmaId(), "Turma"),
                        c.tipoCelebracao(), c.titulo(), c.dataHoraInicioUtc(), c.dataHoraFimUtc(),
                        c.unidadeTerritorialId(), unidades.getOrDefault(c.unidadeTerritorialId(), "Comunidade"),
                        c.localId(), c.ativoIds(), c.ministroClerigoId(), c.eventoCalendarioId(),
                        c.observacoesLiturgicas(), c.status(), false, List.of()))
                .toList();
        return new MinhaCatequeseView(montarViews(minhas, true), encontros, celebracoes);
    }

    @Transactional
    public InscricaoView criar(CriarInscricaoComando cmd) {
        ContextoAcessoCatequese ctx = acessoService.resolverObrigatorio();
        if (!ctx.decisao().podeGerenciarInscricoes()) {
            throw new AcessoCatequeseNegadoException("Permissão insuficiente para registrar inscrições.");
        }
        FielResumo fiel = consultaFiel.buscarPorId(cmd.catequizandoFielId())
                .orElseThrow(() -> new RecursoCatequeseNaoEncontradoException("Fiel catequizando não encontrado."));
        SacramentosCanonicos canonicos = consultaSacramentos.consultar(cmd.catequizandoFielId());
        politicaElegibilidade.validar(cmd.modalidade(), sacramentosRecebidos(cmd, canonicos));
        boolean menorDe18 = ehMenorDe18(fiel.dataNascimento(), cmd.dataInscricao());
        DadosResponsavelLegal responsavel = new DadosResponsavelLegal(
                cmd.responsavelFielId(), cmd.responsavelNome(), cmd.responsavelCpf(), cmd.parentescoResponsavel());
        InscricaoCatequese.validarMenorIdade(menorDe18, responsavel, cmd.consentimentoLgpdAceito());

        boolean admissaoTardia = false;
        StatusInscricaoCatequese statusInicial = cmd.turmaId() == null
                ? StatusInscricaoCatequese.FILA_ESPERA
                : StatusInscricaoCatequese.INSCRITA;
        if (cmd.turmaId() != null) {
            TurmaCatequese turma = turmaRepository.buscarPorId(cmd.turmaId())
                    .orElseThrow(() -> new RecursoCatequeseNaoEncontradoException("Turma não encontrada."));
            if (turma.jaIniciada()) {
                admissaoTardia = true;
                statusInicial = StatusInscricaoCatequese.EM_DISCERNIMENTO_ADMISSAO_TARDIA;
            }
        }
        Instant agora = Instant.now();
        InscricaoCatequese nova = new InscricaoCatequese(
                UUID.randomUUID(),
                cmd.turmaId(),
                cmd.catequizandoFielId(),
                cmd.modalidade(),
                cmd.unidadeTerritorialId(),
                cmd.dataInscricao(),
                new DadosBatismoPrevio(
                        cmd.jaBatizado(), cmd.jaFezPrimeiraEucaristia(), cmd.jaCrismado(),
                        cmd.condicaoCatecumenal(), cmd.paroquiaBatismo(), cmd.dioceseBatismo(),
                        cmd.livroBatismo(), cmd.folhaBatismo(), cmd.termoBatismo()),
                responsavel,
                cmd.consentimentoLgpdAceito(),
                agora,
                cmd.necessidadeAdaptacaoPedagogica(),
                cmd.observacaoAcompanhamento(),
                new DadosAdmissaoTardia(admissaoTardia, cmd.motivoAdmissaoTardia(), null, null, null),
                statusInicial);

        InscricaoCatequese salva = inscricaoRepository.salvar(nova);
        registrarPendenciasSacramentais(cmd, canonicos, salva.id());
        registroConsentimento.registrarEventoSecretaria(new RegistroConsentimentoSecretariaComando(
                TipoTitular.FIEL,
                fiel.id(),
                cmd.consentimentoLgpdAceito(),
                false,
                false,
                menorDe18 ? cmd.responsavelNome() : null,
                menorDe18 ? cmd.responsavelCpf() : null,
                "catequese-inscricao",
                "gestao-paroquia",
                ctx.actor()));
        return montarViews(List.of(salva), ctx.decisao().podeVerDadosSensivelResponsavel()).getFirst();
    }

    @Transactional
    public InscricaoView decidirAdmissaoTardia(UUID inscricaoId, DecidirAdmissaoTardiaComando cmd) {
        ContextoAcessoCatequese ctx = acessoService.resolverObrigatorio();
        if (!ctx.decisao().podeDecidirAdmissaoTardia()) {
            throw new AcessoCatequeseNegadoException(
                    "Apenas Pároco ou Coordenação da Catequese pode registrar o discernimento de admissão tardia.");
        }
        InscricaoCatequese atual = buscarOuFalhar(inscricaoId);
        InscricaoCatequese salva = inscricaoRepository.salvar(atual.decidirAdmissaoTardia(
                cmd.acolher(), cmd.parecerDiscernimento(), ctx.actor(), Instant.now()));
        return montarViews(List.of(salva), ctx.decisao().podeVerDadosSensivelResponsavel()).getFirst();
    }

    @Transactional
    public InscricaoView atualizarStatus(UUID inscricaoId, StatusInscricaoCatequese novoStatus) {
        ContextoAcessoCatequese ctx = acessoService.resolverObrigatorio();
        if (!ctx.decisao().podeGerenciarInscricoes()) {
            throw new AcessoCatequeseNegadoException("Permissão insuficiente para atualizar status da inscrição.");
        }
        if (novoStatus == null) {
            throw new CatequeseDomainException("Novo status é obrigatório.");
        }
        InscricaoCatequese salva = inscricaoRepository.salvar(buscarOuFalhar(inscricaoId).comStatus(novoStatus));
        return montarViews(List.of(salva), ctx.decisao().podeVerDadosSensivelResponsavel()).getFirst();
    }

    @Transactional
    public InscricaoView transferirTurma(UUID inscricaoId, UUID novaTurmaId) {
        ContextoAcessoCatequese ctx = acessoService.resolverObrigatorio();
        if (!ctx.decisao().podeGerenciarInscricoes()) {
            throw new AcessoCatequeseNegadoException("Permissão insuficiente para transferir catequizando.");
        }
        if (turmaRepository.buscarPorId(novaTurmaId).isEmpty()) {
            throw new RecursoCatequeseNaoEncontradoException("Turma de destino não encontrada.");
        }
        InscricaoCatequese salva = inscricaoRepository.salvar(buscarOuFalhar(inscricaoId).transferirPara(novaTurmaId));
        return montarViews(List.of(salva), ctx.decisao().podeVerDadosSensivelResponsavel()).getFirst();
    }

    private InscricaoCatequese buscarOuFalhar(UUID id) {
        return inscricaoRepository.buscarPorId(id)
                .orElseThrow(() -> new RecursoCatequeseNaoEncontradoException("Inscrição não encontrada."));
    }

    /**
     * União, somente leitura, de: assentos canônicos selados (módulo sacramento), declarado na inscrição
     * (pré-preenchido do cadastro do fiel) e histórico de catequese já cursada (cobre a Primeira Eucaristia,
     * que não gera assento).
     */
    private SacramentosRecebidos sacramentosRecebidos(CriarInscricaoComando cmd, SacramentosCanonicos canonicos) {
        SacramentosRecebidos total = new SacramentosRecebidos(
                cmd.jaBatizado() || canonicos.batizado(),
                cmd.jaFezPrimeiraEucaristia() || canonicos.primeiraEucaristia(),
                cmd.jaCrismado() || canonicos.crismado());
        for (InscricaoCatequese anterior : inscricaoRepository.listarPorFiel(cmd.catequizandoFielId())) {
            var previo = anterior.batismoPrevio();
            total = total.ou(new SacramentosRecebidos(
                    previo.jaBatizado(), previo.jaFezPrimeiraEucaristia(), previo.jaCrismado()));
            if (anterior.status() == StatusInscricaoCatequese.CONCLUIDA) {
                total = total.ou(new SacramentosRecebidos(
                        true,
                        anterior.modalidade() == ModalidadeCatequese.INFANTIL_EUCARISTIA,
                        anterior.modalidade() == ModalidadeCatequese.CRISMA_JOVENS));
            }
        }
        return total;
    }

    /**
     * Marca no fiel (e, por derivação, na inscrição) o sacramento declarado que o cadastro não comprova:
     * Batismo/Confirmação sem assento selado e Primeira Eucaristia, que só se confirma manualmente.
     */
    private void registrarPendenciasSacramentais(
            CriarInscricaoComando cmd, SacramentosCanonicos canonicos, UUID inscricaoId) {
        if (cmd.jaBatizado() && !canonicos.batizado()) {
            pendenciasSacramentais.registrarSeAusente(
                    cmd.catequizandoFielId(), SacramentoDeclarado.BATISMO, inscricaoId);
        }
        if (cmd.jaFezPrimeiraEucaristia() && !canonicos.primeiraEucaristia()) {
            pendenciasSacramentais.registrarSeAusente(
                    cmd.catequizandoFielId(), SacramentoDeclarado.PRIMEIRA_EUCARISTIA, inscricaoId);
        }
        if (cmd.jaCrismado() && !canonicos.crismado()) {
            pendenciasSacramentais.registrarSeAusente(
                    cmd.catequizandoFielId(), SacramentoDeclarado.CONFIRMACAO, inscricaoId);
        }
    }

    private static boolean ehMenorDe18(LocalDate dataNascimento, LocalDate dataRef) {
        return dataNascimento != null && Period.between(dataNascimento, dataRef).getYears() < 18;
    }

    private List<InscricaoView> montarViews(List<InscricaoCatequese> inscricoes, boolean podeVerResponsavel) {
        if (inscricoes.isEmpty()) {
            return List.of();
        }
        Set<UUID> fielIds = inscricoes.stream()
                .map(InscricaoCatequese::catequizandoFielId)
                .collect(Collectors.toSet());
        Map<UUID, FielResumo> fieis = consultaFiel.buscarPorIds(fielIds);
        var pendencias = pendenciasSacramentais.listarAbertasPorFieis(fielIds);
        Map<UUID, String> turmas = turmaRepository.listarTodas().stream()
                .collect(Collectors.toMap(TurmaCatequese::id, TurmaCatequese::nome));
        Map<UUID, String> unidades = acessoService.mapaNomesUnidades();
        Map<UUID, List<DiarioBordoCatequese>> diariosPorTurma = inscricoes.stream()
                .map(InscricaoCatequese::turmaId)
                .filter(id -> id != null)
                .distinct()
                .collect(Collectors.toMap(tid -> tid, diarioRepository::listarPorTurma));

        return inscricoes.stream()
                .map(i -> {
                    ResumoFrequencia freq = calcularFrequencia(i, diariosPorTurma);
                    String respNome = podeVerResponsavel && i.responsavel() != null ? i.responsavel().nome() : null;
                    String respCpf = podeVerResponsavel && i.responsavel() != null
                            ? mascararCpf(i.responsavel().cpf())
                            : null;
                    return new InscricaoView(
                            i.id(), i.turmaId(),
                            i.turmaId() == null ? null : turmas.getOrDefault(i.turmaId(), "Turma"),
                            i.catequizandoFielId(),
                            fieis.containsKey(i.catequizandoFielId())
                                    ? fieis.get(i.catequizandoFielId()).nome()
                                    : "Catequizando",
                            i.modalidade(), i.unidadeTerritorialId(),
                            unidades.getOrDefault(i.unidadeTerritorialId(), "Comunidade"),
                            i.dataInscricao(),
                            i.batismoPrevio().jaBatizado(),
                            i.batismoPrevio().jaFezPrimeiraEucaristia(),
                            i.batismoPrevio().jaCrismado(),
                            i.batismoPrevio().condicaoCatecumenal(),
                            i.batismoPrevio().paroquiaBatismo(),
                            i.batismoPrevio().dioceseBatismo(),
                            respNome, respCpf,
                            podeVerResponsavel && i.responsavel() != null ? i.responsavel().parentesco() : null,
                            i.consentimentoLgpdAceito(),
                            i.necessidadeAdaptacaoPedagogica(),
                            i.observacaoAcompanhamento(),
                            i.admissaoTardia().tardia(),
                            i.admissaoTardia().motivo(),
                            i.admissaoTardia().parecerDiscernimento(),
                            i.admissaoTardia().decididoPor(),
                            i.admissaoTardia().decididoEmUtc(),
                            i.status(),
                            freq,
                            pendencias.getOrDefault(i.catequizandoFielId(), Set.of()).stream()
                                    .map(Enum::name).sorted().toList());
                })
                .toList();
    }

    private ResumoFrequencia calcularFrequencia(
            InscricaoCatequese inscricao,
            Map<UUID, List<DiarioBordoCatequese>> diariosPorTurma) {
        if (inscricao.turmaId() == null) {
            return politicaFrequencia.avaliar(List.of());
        }
        List<DiarioBordoCatequese> diarios = new ArrayList<>(
                diariosPorTurma.getOrDefault(inscricao.turmaId(), List.of()));
        diarios.sort(Comparator.comparing(DiarioBordoCatequese::dataAtividade));
        List<StatusPresencaEncontro> historico = new ArrayList<>();
        for (DiarioBordoCatequese diario : diarios) {
            diario.presencas().stream()
                    .filter(p -> p.inscricaoId().equals(inscricao.id()))
                    .map(PresencaEncontro::statusPresenca)
                    .findFirst()
                    .ifPresent(historico::add);
        }
        return politicaFrequencia.avaliar(historico);
    }

    private static String mascararCpf(String cpf) {
        if (cpf == null || cpf.isBlank()) {
            return null;
        }
        String d = cpf.replaceAll("\\D", "");
        if (d.length() != 11) {
            return "***.***.***-**";
        }
        return "***." + d.substring(3, 6) + "." + d.substring(6, 9) + "-**";
    }
}
