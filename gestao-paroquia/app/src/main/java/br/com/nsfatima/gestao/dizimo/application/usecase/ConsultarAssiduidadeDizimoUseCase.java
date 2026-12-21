package br.com.nsfatima.gestao.dizimo.application.usecase;

import br.com.nsfatima.gestao.dizimo.application.dto.DizimoModelos.AssiduidadeResumoDTO;
import br.com.nsfatima.gestao.dizimo.application.dto.DizimoModelos.DizimistaResumoDTO;
import br.com.nsfatima.gestao.dizimo.application.service.ResolvedorAcessoDizimoService;
import br.com.nsfatima.gestao.dizimo.application.service.ResolvedorAcessoDizimoService.ContextoAcessoDizimo;
import br.com.nsfatima.gestao.dizimo.domain.exception.AcessoDizimoNegadoException;
import br.com.nsfatima.gestao.dizimo.domain.model.DevolucaoDizimo;
import br.com.nsfatima.gestao.dizimo.domain.model.Dizimista;
import br.com.nsfatima.gestao.dizimo.domain.port.DevolucaoDizimoRepository;
import br.com.nsfatima.gestao.dizimo.domain.port.DizimistaRepository;
import br.com.nsfatima.gestao.dizimo.domain.type.StatusDevolucao;
import br.com.nsfatima.gestao.dizimo.domain.type.StatusDizimista;
import br.com.nsfatima.gestao.fiel.domain.model.FielResumo;
import br.com.nsfatima.gestao.fiel.domain.repository.ConsultaFielResumoPort;
import br.com.nsfatima.gestao.support.application.port.out.AuditoriaPort;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.YearMonth;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Painel de assiduidade da competência: contabiliza e lista dizimistas que já devolveram e
 * aqueles ainda sem devolução na competência, com sinalizador de acompanhamento fraterno (≥ 3 meses).
 */
@Service
public class ConsultarAssiduidadeDizimoUseCase {

    private static final int LIMIAR_ATENCAO_MESES = 3;

    private final DizimistaRepository dizimistaRepository;
    private final DevolucaoDizimoRepository devolucaoRepository;
    private final ConsultaFielResumoPort consultaFiel;
    private final GerenciarDizimistaUseCase dizimistaUseCase;
    private final ResolvedorAcessoDizimoService acessoService;
    private final AuditoriaPort auditoria;

    public ConsultarAssiduidadeDizimoUseCase(
            DizimistaRepository dizimistaRepository,
            DevolucaoDizimoRepository devolucaoRepository,
            ConsultaFielResumoPort consultaFiel,
            GerenciarDizimistaUseCase dizimistaUseCase,
            ResolvedorAcessoDizimoService acessoService,
            AuditoriaPort auditoria) {
        this.dizimistaRepository = dizimistaRepository;
        this.devolucaoRepository = devolucaoRepository;
        this.consultaFiel = consultaFiel;
        this.dizimistaUseCase = dizimistaUseCase;
        this.acessoService = acessoService;
        this.auditoria = auditoria;
    }

    @Transactional(readOnly = true)
    public AssiduidadeResumoDTO consultar(
            YearMonth competencia,
            UUID unidadeId,
            boolean apenasSemDevolucao,
            String busca) {
        ContextoAcessoDizimo ctx = acessoService.resolverObrigatorio();
        if (!ctx.decisao().podeListarDizimistas()) {
            throw new AcessoDizimoNegadoException("Acesso negado ao painel de assiduidade do dízimo.");
        }
        YearMonth fimCompetencia = competencia;
        List<Dizimista> ativos = dizimistaRepository.listarPorStatus(StatusDizimista.ATIVO).stream()
                .filter(d -> !YearMonth.from(d.getDataAdesao()).isAfter(fimCompetencia))
                .filter(d -> ctx.decisao().permiteUnidade(d.getUnidadeTerritorialId()))
                .filter(d -> unidadeId == null || unidadeId.equals(d.getUnidadeTerritorialId()))
                .toList();

        List<DevolucaoDizimo> devolucoesJanela = devolucaoRepository
                .listarPorCompetenciaEntre(competencia.minusMonths(11), competencia);
        Map<UUID, List<DevolucaoDizimo>> devPorDizimista = devolucoesJanela.stream()
                .collect(Collectors.groupingBy(d -> d.getDizimistaId().value()));
        Map<UUID, FielResumo> fieis = consultaFiel.buscarPorIds(
                ativos.stream().map(Dizimista::getFielId).toList());
        Map<UUID, String> unidades = acessoService.mapaNomesUnidades();

        List<DizimistaResumoDTO> todos = ativos.stream()
                .map(d -> dizimistaUseCase.montarResumo(
                        d, fieis.get(d.getFielId()),
                        devPorDizimista.getOrDefault(d.getId().value(), List.of()),
                        unidades, competencia, ctx))
                .toList();

        int comDevolucao = (int) todos.stream().filter(DizimistaResumoDTO::devolveuNaCompetencia).count();
        int semDevolucao = todos.size() - comDevolucao;
        int atencao = (int) todos.stream()
                .filter(d -> d.mesesConsecutivosSemDevolucao() >= LIMIAR_ATENCAO_MESES)
                .count();
        double percentual = todos.isEmpty()
                ? 0.0
                : BigDecimal.valueOf(comDevolucao * 100.0)
                        .divide(BigDecimal.valueOf(todos.size()), 1, RoundingMode.HALF_UP)
                        .doubleValue();

        BigDecimal totalValor = calcularTotalValor(ctx, devolucoesJanela, ativos, competencia);
        List<DizimistaResumoDTO> filtrados = filtrarLista(todos, apenasSemDevolucao, busca);

        auditoria.log(ctx.actor(), "DIZIMO_ASSIDUIDADE_CONSULTADA", competencia.toString(), "OK");
        return new AssiduidadeResumoDTO(
                competencia.toString(), todos.size(), comDevolucao, semDevolucao,
                atencao, percentual, totalValor, filtrados);
    }

    private BigDecimal calcularTotalValor(
            ContextoAcessoDizimo ctx,
            List<DevolucaoDizimo> devolucoes,
            List<Dizimista> ativos,
            YearMonth competencia) {
        if (!ctx.decisao().podeVerValoresFinanceiros()) {
            return null;
        }
        Set<UUID> dizimistaIds = ativos.stream().map(d -> d.getId().value()).collect(Collectors.toSet());
        return devolucoes.stream()
                .filter(d -> d.getStatus() == StatusDevolucao.CONFIRMADA)
                .filter(d -> d.getCompetencia().equals(competencia))
                .filter(d -> dizimistaIds.contains(d.getDizimistaId().value()))
                .map(DevolucaoDizimo::getValor)
                .reduce(BigDecimal.ZERO, BigDecimal::add)
                .setScale(2, RoundingMode.HALF_UP);
    }

    private List<DizimistaResumoDTO> filtrarLista(
            List<DizimistaResumoDTO> todos,
            boolean apenasSemDevolucao,
            String busca) {
        String termo = busca == null ? "" : busca.trim().toLowerCase(Locale.ROOT);
        return todos.stream()
                .filter(d -> !apenasSemDevolucao || !d.devolveuNaCompetencia())
                .filter(d -> termo.isEmpty()
                        || d.nomeExibicao().toLowerCase(Locale.ROOT).contains(termo)
                        || d.codigoDizimista().toLowerCase(Locale.ROOT).contains(termo)
                        || d.unidadeNome().toLowerCase(Locale.ROOT).contains(termo))
                .toList();
    }
}
