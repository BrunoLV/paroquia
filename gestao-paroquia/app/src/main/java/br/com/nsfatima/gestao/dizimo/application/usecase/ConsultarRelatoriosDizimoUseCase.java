package br.com.nsfatima.gestao.dizimo.application.usecase;

import br.com.nsfatima.gestao.dizimo.application.dto.DizimoModelos.AssiduidadePorComunidadeDTO;
import br.com.nsfatima.gestao.dizimo.application.dto.DizimoModelos.DizimistaResumoDTO;
import br.com.nsfatima.gestao.dizimo.application.dto.DizimoModelos.EvolucaoMensalDTO;
import br.com.nsfatima.gestao.dizimo.application.dto.DizimoModelos.RelatorioGerencialDTO;
import br.com.nsfatima.gestao.dizimo.application.dto.DizimoModelos.RelatorioSinteticoDTO;
import br.com.nsfatima.gestao.dizimo.application.dto.DizimoModelos.TotalPorChaveDTO;
import br.com.nsfatima.gestao.dizimo.application.service.ResolvedorAcessoDizimoService;
import br.com.nsfatima.gestao.dizimo.application.service.ResolvedorAcessoDizimoService.ContextoAcessoDizimo;
import br.com.nsfatima.gestao.dizimo.domain.exception.AcessoDizimoNegadoException;
import br.com.nsfatima.gestao.dizimo.domain.model.DevolucaoDizimo;
import br.com.nsfatima.gestao.dizimo.domain.model.Dizimista;
import br.com.nsfatima.gestao.dizimo.domain.model.SorteioDizimo;
import br.com.nsfatima.gestao.dizimo.domain.port.DevolucaoDizimoRepository;
import br.com.nsfatima.gestao.dizimo.domain.port.DizimistaRepository;
import br.com.nsfatima.gestao.dizimo.domain.port.SorteioDizimoRepository;
import br.com.nsfatima.gestao.dizimo.domain.type.SituacaoAssiduidade;
import br.com.nsfatima.gestao.dizimo.domain.type.StatusDevolucao;
import br.com.nsfatima.gestao.dizimo.domain.type.StatusDizimista;
import br.com.nsfatima.gestao.dizimo.domain.type.StatusEntregaSorteio;
import br.com.nsfatima.gestao.fiel.domain.model.FielResumo;
import br.com.nsfatima.gestao.fiel.domain.repository.ConsultaFielResumoPort;
import br.com.nsfatima.gestao.support.application.port.out.AuditoriaPort;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.YearMonth;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.function.Function;
import java.util.stream.Collectors;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Relatórios oficiais do módulo Dízimo:
 * <ul>
 *   <li><b>Sintético (Cân. 1287 §2):</b> 100% agregado e anônimo para prestação de contas comunitária;</li>
 *   <li><b>Gerencial (Cân. 537 / LGPD):</b> restrito a Pároco, Bispo, Secretaria e CAEP, auditado via {@link AuditoriaPort}.</li>
 * </ul>
 */
@Service
public class ConsultarRelatoriosDizimoUseCase {

    private static final int LIMIAR_ATENCAO_MESES = 3;
    private static final String COMUNIDADE_PADRAO = "Comunidade";

    private final DizimistaRepository dizimistaRepository;
    private final DevolucaoDizimoRepository devolucaoRepository;
    private final SorteioDizimoRepository sorteioRepository;
    private final ConsultaFielResumoPort consultaFiel;
    private final GerenciarDizimistaUseCase dizimistaUseCase;
    private final ResolvedorAcessoDizimoService acessoService;
    private final AuditoriaPort auditoria;

    public ConsultarRelatoriosDizimoUseCase(
            DizimistaRepository dizimistaRepository,
            DevolucaoDizimoRepository devolucaoRepository,
            SorteioDizimoRepository sorteioRepository,
            ConsultaFielResumoPort consultaFiel,
            GerenciarDizimistaUseCase dizimistaUseCase,
            ResolvedorAcessoDizimoService acessoService,
            AuditoriaPort auditoria) {
        this.dizimistaRepository = dizimistaRepository;
        this.devolucaoRepository = devolucaoRepository;
        this.sorteioRepository = sorteioRepository;
        this.consultaFiel = consultaFiel;
        this.dizimistaUseCase = dizimistaUseCase;
        this.acessoService = acessoService;
        this.auditoria = auditoria;
    }

    @Transactional(readOnly = true)
    public RelatorioSinteticoDTO gerarRelatorioSintetico(int ano, UUID unidadeId) {
        acessoService.resolverObrigatorio();
        return compilarSintetico(ano, unidadeId);
    }

    /** Projeção agregada e anônima reutilizável pelo autoatendimento {@code MeuDizimo} (Cân. 1287 §2). */
    @Transactional(readOnly = true)
    public RelatorioSinteticoDTO compilarSintetico(int ano, UUID unidadeId) {
        Map<UUID, String> unidades = acessoService.mapaNomesUnidades();
        List<DevolucaoDizimo> anoDevs = devolucaoRepository
                .listarPorCompetenciaEntre(YearMonth.of(ano, 1), YearMonth.of(ano, 12)).stream()
                .filter(d -> unidadeId == null || unidadeId.equals(d.getUnidadeTerritorialId()))
                .toList();
        List<DevolucaoDizimo> confirmadas = anoDevs.stream()
                .filter(d -> d.getStatus() == StatusDevolucao.CONFIRMADA)
                .toList();
        BigDecimal arrecadado = somar(confirmadas);
        BigDecimal estornado = somar(anoDevs.stream().filter(d -> d.getStatus() == StatusDevolucao.ESTORNADA).toList());
        long unicos = confirmadas.stream().map(d -> d.getDizimistaId().value()).distinct().count();
        BigDecimal ticket = confirmadas.isEmpty()
                ? BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP)
                : arrecadado.divide(BigDecimal.valueOf(confirmadas.size()), 2, RoundingMode.HALF_UP);

        return new RelatorioSinteticoDTO(
                ano,
                unidadeId,
                unidadeId == null ? "Toda a Paróquia" : unidades.getOrDefault(unidadeId, COMUNIDADE_PADRAO),
                arrecadado,
                estornado,
                confirmadas.size(),
                unicos,
                ticket,
                montarEvolucaoMensal(ano, anoDevs),
                agruparPor(confirmadas, d -> d.getTipoDevolucao().name()),
                agruparPor(confirmadas, d -> d.getMeioPagamento().name()),
                agruparPor(confirmadas, d -> unidades.getOrDefault(d.getUnidadeTerritorialId(), COMUNIDADE_PADRAO))
        );
    }

    @Transactional(readOnly = true)
    public RelatorioGerencialDTO gerarRelatorioGerencial(YearMonth competencia, UUID unidadeId) {
        ContextoAcessoDizimo ctx = acessoService.resolverObrigatorio();
        if (!ctx.decisao().podeVerRelatorioGerencial()) {
            throw new AcessoDizimoNegadoException(
                    "Relatório gerencial restrito ao Pároco, Bispo, Secretaria e CAEP (Cân. 537 / LGPD).");
        }
        Map<UUID, String> unidades = acessoService.mapaNomesUnidades();
        List<Dizimista> todos = dizimistaRepository.listarTodos().stream()
                .filter(d -> unidadeId == null || unidadeId.equals(d.getUnidadeTerritorialId()))
                .toList();
        List<Dizimista> ativos = todos.stream().filter(d -> d.getStatus() == StatusDizimista.ATIVO).toList();
        int pausados = (int) todos.stream().filter(d -> d.getStatus() == StatusDizimista.PAUSADO).count();
        int encerrados = (int) todos.stream().filter(d -> d.getStatus() == StatusDizimista.ENCERRADO).count();
        int novasAdesoes = (int) todos.stream()
                .filter(d -> YearMonth.from(d.getDataAdesao()).equals(competencia))
                .count();

        List<DevolucaoDizimo> janela = devolucaoRepository
                .listarPorCompetenciaEntre(competencia.minusMonths(12), competencia).stream()
                .filter(d -> unidadeId == null || unidadeId.equals(d.getUnidadeTerritorialId()))
                .toList();
        List<DevolucaoDizimo> confMes = confirmadasNaCompetencia(janela, competencia);
        BigDecimal totalRealizado = somar(confMes);
        BigDecimal totalAnterior = somar(confirmadasNaCompetencia(janela, competencia.minusMonths(1)));
        BigDecimal totalAnoAnt = somar(confirmadasNaCompetencia(janela, competencia.minusMonths(12)));
        BigDecimal ticket = confMes.isEmpty()
                ? BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP)
                : totalRealizado.divide(BigDecimal.valueOf(confMes.size()), 2, RoundingMode.HALF_UP);

        Map<UUID, List<DevolucaoDizimo>> devPorDz = janela.stream()
                .collect(Collectors.groupingBy(d -> d.getDizimistaId().value()));
        Map<UUID, FielResumo> fieis = consultaFiel.buscarPorIds(ativos.stream().map(Dizimista::getFielId).toList());
        List<DizimistaResumoDTO> resumos = ativos.stream()
                .map(d -> dizimistaUseCase.montarResumo(
                        d, fieis.get(d.getFielId()), devPorDz.getOrDefault(d.getId().value(), List.of()),
                        unidades, competencia, ctx))
                .toList();
        int comDev = (int) resumos.stream().filter(DizimistaResumoDTO::devolveuNaCompetencia).count();
        double taxa = calcularPercentual(comDev, resumos.size());
        BigDecimal compromisso = ativos.stream()
                .map(Dizimista::getValorCompromisso)
                .filter(v -> v != null)
                .reduce(BigDecimal.ZERO, BigDecimal::add)
                .setScale(2, RoundingMode.HALF_UP);

        List<SorteioDizimo> sorteiosMes = sorteioRepository.listarTodos().stream()
                .filter(s -> s.getCompetencia().equals(competencia))
                .filter(s -> unidadeId == null || unidadeId.equals(s.getUnidadeTerritorialId()))
                .toList();
        long aniversariantes = contarAniversariantes(ativos, fieis, competencia.getMonthValue());
        auditoria.log(ctx.actor(), "DIZIMO_RELATORIO_GERENCIAL", competencia.toString(), "OK");

        return new RelatorioGerencialDTO(
                competencia.toString(),
                unidadeId,
                unidadeId == null ? "Toda a Paróquia" : unidades.getOrDefault(unidadeId, COMUNIDADE_PADRAO),
                ativos.size(),
                pausados,
                encerrados,
                novasAdesoes,
                taxa,
                totalRealizado,
                compromisso,
                totalRealizado.subtract(totalAnterior),
                totalRealizado.subtract(totalAnoAnt),
                ticket,
                contarSituacao(resumos, SituacaoAssiduidade.ASSIDUO),
                contarSituacao(resumos, SituacaoAssiduidade.IRREGULAR),
                contarSituacao(resumos, SituacaoAssiduidade.SEM_DEVOLUCAO_RECENTE),
                contarSituacao(resumos, SituacaoAssiduidade.NOVO),
                aniversariantes,
                sorteiosMes.size(),
                sorteiosMes.stream().filter(s -> s.getStatusEntrega() == StatusEntregaSorteio.ENTREGUE).count(),
                agruparComunidades(resumos, confMes, unidades),
                agruparPor(confMes, d -> d.getMeioPagamento().name()),
                resumos.stream().filter(r -> r.mesesConsecutivosSemDevolucao() >= LIMIAR_ATENCAO_MESES).toList()
        );
    }

    private List<EvolucaoMensalDTO> montarEvolucaoMensal(int ano, List<DevolucaoDizimo> anoDevs) {
        Map<YearMonth, List<DevolucaoDizimo>> porMes = anoDevs.stream()
                .collect(Collectors.groupingBy(DevolucaoDizimo::getCompetencia));
        List<EvolucaoMensalDTO> lista = new ArrayList<>();
        for (int m = 1; m <= 12; m++) {
            YearMonth ym = YearMonth.of(ano, m);
            List<DevolucaoDizimo> mesDevs = porMes.getOrDefault(ym, List.of());
            List<DevolucaoDizimo> conf = mesDevs.stream()
                    .filter(d -> d.getStatus() == StatusDevolucao.CONFIRMADA).toList();
            List<DevolucaoDizimo> est = mesDevs.stream()
                    .filter(d -> d.getStatus() == StatusDevolucao.ESTORNADA).toList();
            lista.add(new EvolucaoMensalDTO(
                    ym.toString(),
                    conf.size(),
                    conf.stream().map(d -> d.getDizimistaId().value()).distinct().count(),
                    somar(conf),
                    somar(est)));
        }
        return lista;
    }

    private List<AssiduidadePorComunidadeDTO> agruparComunidades(
            List<DizimistaResumoDTO> resumos,
            List<DevolucaoDizimo> confMes,
            Map<UUID, String> unidades) {
        Map<UUID, List<DizimistaResumoDTO>> dzPorCom = resumos.stream()
                .collect(Collectors.groupingBy(DizimistaResumoDTO::unidadeTerritorialId));
        Map<UUID, List<DevolucaoDizimo>> devPorCom = confMes.stream()
                .collect(Collectors.groupingBy(DevolucaoDizimo::getUnidadeTerritorialId));
        return dzPorCom.entrySet().stream()
                .map(e -> {
                    List<DizimistaResumoDTO> lista = e.getValue();
                    int com = (int) lista.stream().filter(DizimistaResumoDTO::devolveuNaCompetencia).count();
                    int atencao = (int) lista.stream()
                            .filter(r -> r.mesesConsecutivosSemDevolucao() >= LIMIAR_ATENCAO_MESES).count();
                    BigDecimal comp = lista.stream()
                            .map(DizimistaResumoDTO::valorCompromisso)
                            .filter(v -> v != null)
                            .reduce(BigDecimal.ZERO, BigDecimal::add)
                            .setScale(2, RoundingMode.HALF_UP);
                    return new AssiduidadePorComunidadeDTO(
                            e.getKey(),
                            unidades.getOrDefault(e.getKey(), COMUNIDADE_PADRAO),
                            lista.size(),
                            com,
                            lista.size() - com,
                            atencao,
                            calcularPercentual(com, lista.size()),
                            somar(devPorCom.getOrDefault(e.getKey(), List.of())),
                            comp);
                })
                .sorted(Comparator.comparing(AssiduidadePorComunidadeDTO::unidadeNome))
                .toList();
    }

    private List<TotalPorChaveDTO> agruparPor(
            List<DevolucaoDizimo> devs,
            Function<DevolucaoDizimo, String> chaveFn) {
        return devs.stream()
                .collect(Collectors.groupingBy(chaveFn))
                .entrySet().stream()
                .map(e -> new TotalPorChaveDTO(e.getKey(), e.getValue().size(), somar(e.getValue())))
                .sorted(Comparator.comparing(TotalPorChaveDTO::valorTotal).reversed())
                .toList();
    }

    private List<DevolucaoDizimo> confirmadasNaCompetencia(List<DevolucaoDizimo> lista, YearMonth ym) {
        return lista.stream()
                .filter(d -> d.getStatus() == StatusDevolucao.CONFIRMADA && d.getCompetencia().equals(ym))
                .toList();
    }

    private long contarSituacao(List<DizimistaResumoDTO> resumos, SituacaoAssiduidade situacao) {
        return resumos.stream().filter(r -> r.situacaoAssiduidade() == situacao).count();
    }

    private long contarAniversariantes(List<Dizimista> ativos, Map<UUID, FielResumo> fieis, int mes) {
        return ativos.stream()
                .filter(Dizimista::isAutorizarIntencaoAniversario)
                .filter(d -> {
                    FielResumo f = fieis.get(d.getFielId());
                    boolean nat = f != null && f.permitirDivulgacaoAniversario()
                            && f.dataNascimento() != null && f.dataNascimento().getMonthValue() == mes;
                    boolean mat = d.getDataAniversarioMatrimonio() != null
                            && d.getDataAniversarioMatrimonio().getMonthValue() == mes;
                    return nat || mat;
                })
                .count();
    }

    private BigDecimal somar(List<DevolucaoDizimo> devs) {
        return devs.stream()
                .map(DevolucaoDizimo::getValor)
                .reduce(BigDecimal.ZERO, BigDecimal::add)
                .setScale(2, RoundingMode.HALF_UP);
    }

    private double calcularPercentual(int parte, int total) {
        if (total == 0) {
            return 0.0;
        }
        return BigDecimal.valueOf(parte * 100.0)
                .divide(BigDecimal.valueOf(total), 1, RoundingMode.HALF_UP)
                .doubleValue();
    }
}
