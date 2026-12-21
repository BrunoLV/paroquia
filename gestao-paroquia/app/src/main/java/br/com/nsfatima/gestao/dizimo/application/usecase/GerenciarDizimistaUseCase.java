package br.com.nsfatima.gestao.dizimo.application.usecase;

import br.com.nsfatima.gestao.dizimo.application.dto.DizimoModelos.AtualizarDizimistaComando;
import br.com.nsfatima.gestao.dizimo.application.dto.DizimoModelos.CadastrarDizimistaComando;
import br.com.nsfatima.gestao.dizimo.application.dto.DizimoModelos.DevolucaoDTO;
import br.com.nsfatima.gestao.dizimo.application.dto.DizimoModelos.DizimistaDetalheDTO;
import br.com.nsfatima.gestao.dizimo.application.dto.DizimoModelos.DizimistaResumoDTO;
import br.com.nsfatima.gestao.dizimo.application.service.ResolvedorAcessoDizimoService;
import br.com.nsfatima.gestao.dizimo.application.service.ResolvedorAcessoDizimoService.ContextoAcessoDizimo;
import br.com.nsfatima.gestao.dizimo.domain.exception.AcessoDizimoNegadoException;
import br.com.nsfatima.gestao.dizimo.domain.exception.DizimistaNaoEncontradoException;
import br.com.nsfatima.gestao.dizimo.domain.exception.DizimoDomainException;
import br.com.nsfatima.gestao.dizimo.domain.model.DadosCadastroDizimista;
import br.com.nsfatima.gestao.dizimo.domain.model.DevolucaoDizimo;
import br.com.nsfatima.gestao.dizimo.domain.model.Dizimista;
import br.com.nsfatima.gestao.dizimo.domain.model.DizimistaId;
import br.com.nsfatima.gestao.dizimo.domain.policy.PoliticaAssiduidadeDizimista;
import br.com.nsfatima.gestao.dizimo.domain.policy.PoliticaAssiduidadeDizimista.ResultadoAssiduidade;
import br.com.nsfatima.gestao.dizimo.domain.port.DevolucaoDizimoRepository;
import br.com.nsfatima.gestao.dizimo.domain.port.DizimistaRepository;
import br.com.nsfatima.gestao.dizimo.domain.type.StatusDizimista;
import br.com.nsfatima.gestao.fiel.domain.model.FielResumo;
import br.com.nsfatima.gestao.fiel.domain.repository.ConsultaFielResumoPort;
import br.com.nsfatima.gestao.support.application.port.out.AuditoriaPort;
import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Casos de uso de cadastro, edição, ciclo de vida e consulta de dizimistas (LGPD + ABAC). */
@Service
public class GerenciarDizimistaUseCase {

    private static final String RESULTADO_OK = "OK";

    private final DizimistaRepository dizimistaRepository;
    private final DevolucaoDizimoRepository devolucaoRepository;
    private final ConsultaFielResumoPort consultaFiel;
    private final ResolvedorAcessoDizimoService acessoService;
    private final AuditoriaPort auditoria;
    private final Clock clock;
    private final PoliticaAssiduidadeDizimista politicaAssiduidade = new PoliticaAssiduidadeDizimista();

    @Autowired
    public GerenciarDizimistaUseCase(
            DizimistaRepository dizimistaRepository,
            DevolucaoDizimoRepository devolucaoRepository,
            ConsultaFielResumoPort consultaFiel,
            ResolvedorAcessoDizimoService acessoService,
            AuditoriaPort auditoria) {
        this(dizimistaRepository, devolucaoRepository, consultaFiel, acessoService, auditoria, Clock.systemUTC());
    }

    GerenciarDizimistaUseCase(
            DizimistaRepository dizimistaRepository,
            DevolucaoDizimoRepository devolucaoRepository,
            ConsultaFielResumoPort consultaFiel,
            ResolvedorAcessoDizimoService acessoService,
            AuditoriaPort auditoria,
            Clock clock) {
        this.dizimistaRepository = dizimistaRepository;
        this.devolucaoRepository = devolucaoRepository;
        this.consultaFiel = consultaFiel;
        this.acessoService = acessoService;
        this.auditoria = auditoria;
        this.clock = clock;
    }

    @Transactional
    public DizimistaResumoDTO cadastrar(CadastrarDizimistaComando cmd) {
        ContextoAcessoDizimo ctx = exigirGestao(cmd.unidadeTerritorialId());
        if (dizimistaRepository.existePorFielId(cmd.fielId())) {
            throw new DizimoDomainException("Este fiel já possui cadastro como dizimista.");
        }
        FielResumo fiel = consultaFiel.buscarPorId(cmd.fielId())
                .orElseThrow(() -> new DizimoDomainException("Fiel informado não encontrado."));
        String codigo = gerarProximoCodigo();
        DadosCadastroDizimista dados = new DadosCadastroDizimista(
                cmd.unidadeTerritorialId(),
                cmd.nomeParaIntencao(),
                cmd.dataAniversarioMatrimonio(),
                cmd.diaPreferencial(),
                cmd.valorCompromisso(),
                cmd.meioPreferencial(),
                cmd.autorizarIntencaoAniversario(),
                cmd.autorizarParticipacaoSorteio()
        );
        LocalDate adesao = cmd.dataAdesao() == null ? LocalDate.now(clock) : cmd.dataAdesao();
        Dizimista salvo = dizimistaRepository.salvar(
                Dizimista.cadastrar(
                        cmd.fielId(), codigo, adesao, cmd.consentimentoAceito(), dados, Instant.now(clock)));
        auditoria.log(ctx.actor(), "DIZIMISTA_CRIADO", salvo.getId().value().toString(), RESULTADO_OK);
        return montarResumo(salvo, fiel, List.of(), acessoService.mapaNomesUnidades(), YearMonth.now(clock), ctx);
    }

    @Transactional
    public DizimistaResumoDTO atualizar(UUID id, AtualizarDizimistaComando cmd) {
        ContextoAcessoDizimo ctx = exigirGestao(cmd.unidadeTerritorialId());
        Dizimista dizimista = buscarOuFalhar(id);
        validarEscopoUnidade(ctx, dizimista.getUnidadeTerritorialId());
        dizimista.atualizar(new DadosCadastroDizimista(
                cmd.unidadeTerritorialId(),
                cmd.nomeParaIntencao(),
                cmd.dataAniversarioMatrimonio(),
                cmd.diaPreferencial(),
                cmd.valorCompromisso(),
                cmd.meioPreferencial(),
                cmd.autorizarIntencaoAniversario(),
                cmd.autorizarParticipacaoSorteio()
        ));
        Dizimista salvo = dizimistaRepository.salvar(dizimista);
        FielResumo fiel = consultaFiel.buscarPorId(salvo.getFielId()).orElse(null);
        List<DevolucaoDizimo> devolucoes = devolucaoRepository.listarPorDizimista(salvo.getId());
        auditoria.log(ctx.actor(), "DIZIMISTA_ATUALIZADO", salvo.getId().value().toString(), RESULTADO_OK);
        return montarResumo(salvo, fiel, devolucoes, acessoService.mapaNomesUnidades(), YearMonth.now(clock), ctx);
    }

    @Transactional
    public DizimistaResumoDTO alterarStatus(UUID id, StatusDizimista novoStatus, String motivo) {
        Dizimista dizimista = buscarOuFalhar(id);
        ContextoAcessoDizimo ctx = exigirGestao(dizimista.getUnidadeTerritorialId());
        if (novoStatus == StatusDizimista.PAUSADO) {
            dizimista.pausar(motivo);
        } else if (novoStatus == StatusDizimista.ATIVO) {
            dizimista.reativar();
        } else {
            dizimista.encerrar(motivo);
        }
        Dizimista salvo = dizimistaRepository.salvar(dizimista);
        FielResumo fiel = consultaFiel.buscarPorId(salvo.getFielId()).orElse(null);
        List<DevolucaoDizimo> devolucoes = devolucaoRepository.listarPorDizimista(salvo.getId());
        auditoria.log(ctx.actor(), "DIZIMISTA_STATUS_" + novoStatus.name(),
                salvo.getId().value().toString(), RESULTADO_OK);
        return montarResumo(salvo, fiel, devolucoes, acessoService.mapaNomesUnidades(), YearMonth.now(clock), ctx);
    }

    @Transactional(readOnly = true)
    public List<DizimistaResumoDTO> listar(StatusDizimista status, UUID unidadeId, String busca) {
        ContextoAcessoDizimo ctx = acessoService.resolverObrigatorio();
        if (!ctx.decisao().podeListarDizimistas()) {
            throw new AcessoDizimoNegadoException("Acesso negado à listagem nominal de dizimistas.");
        }
        YearMonth referencia = YearMonth.now(clock);
        List<Dizimista> base = status == null
                ? dizimistaRepository.listarTodos()
                : dizimistaRepository.listarPorStatus(status);
        Map<UUID, FielResumo> fieis = consultaFiel.buscarPorIds(
                base.stream().map(Dizimista::getFielId).toList());
        Map<UUID, String> unidades = acessoService.mapaNomesUnidades();
        Map<UUID, List<DevolucaoDizimo>> devPorDizimista = devolucaoRepository
                .listarPorCompetenciaEntre(referencia.minusMonths(11), referencia)
                .stream()
                .collect(Collectors.groupingBy(d -> d.getDizimistaId().value()));
        String termo = busca == null ? "" : busca.trim().toLowerCase(Locale.ROOT);
        auditoria.log(ctx.actor(), "DIZIMISTAS_LISTADOS", "dizimistas", RESULTADO_OK);
        return base.stream()
                .filter(d -> ctx.decisao().permiteUnidade(d.getUnidadeTerritorialId()))
                .filter(d -> unidadeId == null || unidadeId.equals(d.getUnidadeTerritorialId()))
                .map(d -> montarResumo(d, fieis.get(d.getFielId()),
                        devPorDizimista.getOrDefault(d.getId().value(), List.of()), unidades, referencia, ctx))
                .filter(dto -> termo.isEmpty() || correspondeBusca(dto, termo))
                .toList();
    }

    @Transactional(readOnly = true)
    public DizimistaDetalheDTO detalhar(UUID id) {
        ContextoAcessoDizimo ctx = acessoService.resolverObrigatorio();
        if (!ctx.decisao().podeListarDizimistas()) {
            throw new AcessoDizimoNegadoException("Acesso negado aos detalhes do dizimista.");
        }
        Dizimista dizimista = buscarOuFalhar(id);
        validarEscopoUnidade(ctx, dizimista.getUnidadeTerritorialId());
        YearMonth referencia = YearMonth.now(clock);
        FielResumo fiel = consultaFiel.buscarPorId(dizimista.getFielId()).orElse(null);
        List<DevolucaoDizimo> devolucoes = devolucaoRepository.listarPorDizimista(dizimista.getId());
        Map<UUID, String> unidades = acessoService.mapaNomesUnidades();
        ResultadoAssiduidade assid = politicaAssiduidade.avaliar(dizimista, devolucoes, referencia);
        DizimistaResumoDTO resumo = montarResumo(dizimista, fiel, devolucoes, unidades, referencia, ctx);
        boolean verValores = ctx.decisao().podeVerValoresFinanceiros();
        List<DevolucaoDTO> devDtos = devolucoes.stream()
                .map(d -> toDevolucaoDto(d, dizimista, resumo.nomeExibicao(), unidades, referencia, ctx, verValores))
                .toList();
        auditoria.log(ctx.actor(), "DIZIMISTA_VISUALIZADO", id.toString(), RESULTADO_OK);
        return new DizimistaDetalheDTO(resumo, assid.historico12Meses(), devDtos);
    }

    public DizimistaResumoDTO montarResumo(
            Dizimista d,
            FielResumo fiel,
            List<DevolucaoDizimo> devolucoes,
            Map<UUID, String> unidades,
            YearMonth referencia,
            ContextoAcessoDizimo ctx) {
        ResultadoAssiduidade assid = politicaAssiduidade.avaliar(d, devolucoes, referencia);
        boolean verValores = ctx.decisao().podeVerValoresFinanceiros();
        String nomeFiel = fiel == null ? null : fiel.nome();
        return new DizimistaResumoDTO(
                d.getId().value(),
                d.getFielId(),
                d.getCodigoDizimista(),
                d.nomeExibicaoLiturgica(nomeFiel),
                d.getNomeParaIntencao(),
                d.getUnidadeTerritorialId(),
                unidades.getOrDefault(d.getUnidadeTerritorialId(), "Comunidade"),
                d.getDataAniversarioMatrimonio(),
                fiel == null ? null : fiel.dataNascimento(),
                fiel == null ? null : fiel.email(),
                fiel == null ? null : fiel.celular(),
                d.getDiaPreferencial(),
                verValores ? d.getValorCompromisso() : null,
                d.getMeioPreferencial(),
                d.getStatus(),
                d.getDataAdesao(),
                d.isAutorizarIntencaoAniversario(),
                d.isAutorizarParticipacaoSorteio(),
                fiel != null && fiel.permitirDivulgacaoAniversario(),
                d.getMotivoStatus(),
                assid.devolveuNaCompetencia(),
                assid.mesesConsecutivosSemDevolucao(),
                assid.situacao(),
                verValores
        );
    }

    private DevolucaoDTO toDevolucaoDto(
            DevolucaoDizimo d,
            Dizimista dizimista,
            String nome,
            Map<UUID, String> unidades,
            YearMonth atual,
            ContextoAcessoDizimo ctx,
            boolean verValores) {
        return new DevolucaoDTO(
                d.getId().value(),
                dizimista.getId().value(),
                dizimista.getCodigoDizimista(),
                nome,
                d.getCompetencia().toString(),
                d.getTipoDevolucao(),
                verValores ? d.getValor() : null,
                d.getDataDevolucao(),
                d.getMeioPagamento(),
                d.getUnidadeTerritorialId(),
                unidades.getOrDefault(d.getUnidadeTerritorialId(), "Comunidade"),
                d.getNumeroRecibo(),
                d.getStatus(),
                d.getObservacaoInterna(),
                d.getMotivoEstorno(),
                d.getEstornadoEmUtc(),
                d.getEstornadoPor(),
                ctx.decisao().podeEstornar(d.getCompetencia(), atual)
        );
    }

    private boolean correspondeBusca(DizimistaResumoDTO dto, String termo) {
        return dto.nomeExibicao().toLowerCase(Locale.ROOT).contains(termo)
                || dto.codigoDizimista().toLowerCase(Locale.ROOT).contains(termo)
                || dto.unidadeNome().toLowerCase(Locale.ROOT).contains(termo);
    }

    private String gerarProximoCodigo() {
        long seq = dizimistaRepository.contarTotal() + 1;
        String codigo = String.format("DZ-%04d", seq);
        while (dizimistaRepository.existePorCodigo(codigo)) {
            seq++;
            codigo = String.format("DZ-%04d", seq);
        }
        return codigo;
    }

    private Dizimista buscarOuFalhar(UUID id) {
        return dizimistaRepository.buscarPorId(new DizimistaId(id))
                .orElseThrow(() -> new DizimistaNaoEncontradoException("Dizimista não encontrado."));
    }

    private ContextoAcessoDizimo exigirGestao(UUID unidadeId) {
        ContextoAcessoDizimo ctx = acessoService.resolverObrigatorio();
        if (!ctx.decisao().podeGerenciarDizimistas()) {
            throw new AcessoDizimoNegadoException("Você não possui permissão para alterar dizimistas.");
        }
        validarEscopoUnidade(ctx, unidadeId);
        return ctx;
    }

    private void validarEscopoUnidade(ContextoAcessoDizimo ctx, UUID unidadeId) {
        if (!ctx.decisao().permiteUnidade(unidadeId)) {
            throw new AcessoDizimoNegadoException(
                    "Operação restrita às comunidades vinculadas ao seu escopo pastoral.");
        }
    }
}
