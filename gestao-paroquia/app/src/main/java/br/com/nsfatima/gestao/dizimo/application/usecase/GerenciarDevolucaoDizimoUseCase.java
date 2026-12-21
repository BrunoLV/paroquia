package br.com.nsfatima.gestao.dizimo.application.usecase;

import br.com.nsfatima.gestao.dizimo.application.dto.DizimoModelos.DevolucaoDTO;
import br.com.nsfatima.gestao.dizimo.application.dto.DizimoModelos.FiltroDevolucoes;
import br.com.nsfatima.gestao.dizimo.application.dto.DizimoModelos.RegistrarDevolucaoComando;
import br.com.nsfatima.gestao.dizimo.application.service.ResolvedorAcessoDizimoService;
import br.com.nsfatima.gestao.dizimo.application.service.ResolvedorAcessoDizimoService.ContextoAcessoDizimo;
import br.com.nsfatima.gestao.dizimo.domain.exception.AcessoDizimoNegadoException;
import br.com.nsfatima.gestao.dizimo.domain.exception.DevolucaoNaoEncontradaException;
import br.com.nsfatima.gestao.dizimo.domain.exception.DizimistaNaoEncontradoException;
import br.com.nsfatima.gestao.dizimo.domain.model.DevolucaoDizimo;
import br.com.nsfatima.gestao.dizimo.domain.model.DevolucaoDizimoId;
import br.com.nsfatima.gestao.dizimo.domain.model.Dizimista;
import br.com.nsfatima.gestao.dizimo.domain.model.DizimistaId;
import br.com.nsfatima.gestao.dizimo.domain.port.DevolucaoDizimoRepository;
import br.com.nsfatima.gestao.dizimo.domain.port.DizimistaRepository;
import br.com.nsfatima.gestao.fiel.domain.model.FielResumo;
import br.com.nsfatima.gestao.fiel.domain.repository.ConsultaFielResumoPort;
import br.com.nsfatima.gestao.support.application.port.out.AuditoriaPort;
import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.function.Function;
import java.util.stream.Collectors;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Casos de uso de registro imutável, consulta e estorno auditado de devoluções de dízimo (Cân. 1284).
 * Jamais realiza exclusão física nem registra valores ou nomes em logs.
 */
@Service
public class GerenciarDevolucaoDizimoUseCase {

    private static final String RESULTADO_OK = "OK";

    private final DevolucaoDizimoRepository devolucaoRepository;
    private final DizimistaRepository dizimistaRepository;
    private final ConsultaFielResumoPort consultaFiel;
    private final ResolvedorAcessoDizimoService acessoService;
    private final AuditoriaPort auditoria;
    private final Clock clock;

    @Autowired
    public GerenciarDevolucaoDizimoUseCase(
            DevolucaoDizimoRepository devolucaoRepository,
            DizimistaRepository dizimistaRepository,
            ConsultaFielResumoPort consultaFiel,
            ResolvedorAcessoDizimoService acessoService,
            AuditoriaPort auditoria) {
        this(devolucaoRepository, dizimistaRepository, consultaFiel, acessoService, auditoria, Clock.systemUTC());
    }

    GerenciarDevolucaoDizimoUseCase(
            DevolucaoDizimoRepository devolucaoRepository,
            DizimistaRepository dizimistaRepository,
            ConsultaFielResumoPort consultaFiel,
            ResolvedorAcessoDizimoService acessoService,
            AuditoriaPort auditoria,
            Clock clock) {
        this.devolucaoRepository = devolucaoRepository;
        this.dizimistaRepository = dizimistaRepository;
        this.consultaFiel = consultaFiel;
        this.acessoService = acessoService;
        this.auditoria = auditoria;
        this.clock = clock;
    }

    @Transactional
    public DevolucaoDTO registrar(RegistrarDevolucaoComando cmd) {
        ContextoAcessoDizimo ctx = acessoService.resolverObrigatorio();
        if (!ctx.decisao().podeRegistrarDevolucao()) {
            throw new AcessoDizimoNegadoException("Você não possui permissão para registrar devoluções.");
        }
        Dizimista dizimista = dizimistaRepository.buscarPorId(new DizimistaId(cmd.dizimistaId()))
                .orElseThrow(() -> new DizimistaNaoEncontradoException("Dizimista não encontrado."));
        UUID unidade = cmd.unidadeTerritorialId() == null
                ? dizimista.getUnidadeTerritorialId()
                : cmd.unidadeTerritorialId();
        if (!ctx.decisao().permiteUnidade(unidade)
                || !ctx.decisao().permiteUnidade(dizimista.getUnidadeTerritorialId())) {
            throw new AcessoDizimoNegadoException("Devolução fora do escopo da sua comunidade.");
        }
        LocalDate data = cmd.dataDevolucao() == null ? LocalDate.now(clock) : cmd.dataDevolucao();
        String recibo = gerarNumeroRecibo(cmd.competencia().getYear());
        DevolucaoDizimo salva = devolucaoRepository.salvar(DevolucaoDizimo.registrar(
                new DevolucaoDizimo.NovoLancamento(
                        dizimista.getId(),
                        cmd.competencia(),
                        cmd.tipoDevolucao(),
                        cmd.valor(),
                        data,
                        cmd.meioPagamento(),
                        unidade,
                        recibo,
                        cmd.observacaoInterna()
                )));
        auditoria.log(ctx.actor(), "DIZIMO_DEVOLUCAO_REGISTRADA", salva.getId().value().toString(), RESULTADO_OK);
        FielResumo fiel = consultaFiel.buscarPorId(dizimista.getFielId()).orElse(null);
        return toDto(salva, dizimista, fiel, acessoService.mapaNomesUnidades(), YearMonth.now(clock), ctx, true);
    }

    @Transactional
    public DevolucaoDTO estornar(UUID devolucaoId, String motivo) {
        ContextoAcessoDizimo ctx = acessoService.resolverObrigatorio();
        DevolucaoDizimo devolucao = devolucaoRepository.buscarPorId(new DevolucaoDizimoId(devolucaoId))
                .orElseThrow(() -> new DevolucaoNaoEncontradaException("Devolução não encontrada."));
        YearMonth atual = YearMonth.now(clock);
        if (!ctx.decisao().podeEstornar(devolucao.getCompetencia(), atual)) {
            throw new AcessoDizimoNegadoException(
                    "Estorno negado: a Secretaria pode estornar apenas devoluções da competência corrente.");
        }
        devolucao.estornar(motivo, ctx.actor(), Instant.now(clock));
        DevolucaoDizimo salva = devolucaoRepository.salvar(devolucao);
        auditoria.log(ctx.actor(), "DIZIMO_DEVOLUCAO_ESTORNADA", salva.getId().value().toString(), RESULTADO_OK);
        Dizimista dizimista = dizimistaRepository.buscarPorId(salva.getDizimistaId())
                .orElseThrow(() -> new DizimistaNaoEncontradoException("Dizimista não encontrado."));
        FielResumo fiel = consultaFiel.buscarPorId(dizimista.getFielId()).orElse(null);
        return toDto(salva, dizimista, fiel, acessoService.mapaNomesUnidades(), atual, ctx, true);
    }

    @Transactional(readOnly = true)
    public List<DevolucaoDTO> listar(FiltroDevolucoes filtro) {
        ContextoAcessoDizimo ctx = acessoService.resolverObrigatorio();
        if (!ctx.decisao().podeListarDizimistas()) {
            throw new AcessoDizimoNegadoException("Acesso negado às devoluções de dízimo.");
        }
        YearMonth atual = YearMonth.now(clock);
        List<DevolucaoDizimo> base = carregarBase(filtro, atual);
        Map<UUID, Dizimista> dizimistas = dizimistaRepository.listarTodos().stream()
                .collect(Collectors.toMap(d -> d.getId().value(), Function.identity()));
        Map<UUID, FielResumo> fieis = consultaFiel.buscarPorIds(
                dizimistas.values().stream().map(Dizimista::getFielId).toList());
        Map<UUID, String> unidades = acessoService.mapaNomesUnidades();
        boolean verValores = ctx.decisao().podeVerValoresFinanceiros();
        auditoria.log(ctx.actor(), "DIZIMO_DEVOLUCOES_LISTADAS", "devolucoes", RESULTADO_OK);
        return base.stream()
                .filter(d -> ctx.decisao().permiteUnidade(d.getUnidadeTerritorialId()))
                .filter(d -> filtro.unidadeTerritorialId() == null
                        || filtro.unidadeTerritorialId().equals(d.getUnidadeTerritorialId()))
                .filter(d -> filtro.meioPagamento() == null || filtro.meioPagamento() == d.getMeioPagamento())
                .filter(d -> filtro.status() == null || filtro.status() == d.getStatus())
                .map(d -> {
                    Dizimista dz = dizimistas.get(d.getDizimistaId().value());
                    FielResumo f = dz == null ? null : fieis.get(dz.getFielId());
                    return toDto(d, dz, f, unidades, atual, ctx, verValores);
                })
                .toList();
    }

    private List<DevolucaoDizimo> carregarBase(FiltroDevolucoes filtro, YearMonth atual) {
        if (filtro.dizimistaId() != null) {
            return devolucaoRepository.listarPorDizimista(new DizimistaId(filtro.dizimistaId()));
        }
        if (filtro.competencia() != null) {
            return devolucaoRepository.listarPorCompetencia(filtro.competencia());
        }
        return devolucaoRepository.listarPorCompetenciaEntre(atual.minusMonths(11), atual);
    }

    private DevolucaoDTO toDto(
            DevolucaoDizimo d,
            Dizimista dizimista,
            FielResumo fiel,
            Map<UUID, String> unidades,
            YearMonth atual,
            ContextoAcessoDizimo ctx,
            boolean verValores) {
        String nome = dizimista == null
                ? "Dizimista"
                : dizimista.nomeExibicaoLiturgica(fiel == null ? null : fiel.nome());
        String codigo = dizimista == null ? "-" : dizimista.getCodigoDizimista();
        return new DevolucaoDTO(
                d.getId().value(),
                d.getDizimistaId().value(),
                codigo,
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

    private String gerarNumeroRecibo(int ano) {
        long seq = devolucaoRepository.contarNoAno(ano) + 1;
        return String.format("DZ-%d-%06d", ano, seq);
    }
}
