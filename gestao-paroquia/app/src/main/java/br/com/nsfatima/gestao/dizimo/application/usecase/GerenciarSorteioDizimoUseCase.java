package br.com.nsfatima.gestao.dizimo.application.usecase;

import br.com.nsfatima.gestao.dizimo.application.dto.DizimoModelos.ExecutarSorteioComando;
import br.com.nsfatima.gestao.dizimo.application.dto.DizimoModelos.PreviaSorteioDTO;
import br.com.nsfatima.gestao.dizimo.application.dto.DizimoModelos.SorteioDTO;
import br.com.nsfatima.gestao.dizimo.application.service.ResolvedorAcessoDizimoService;
import br.com.nsfatima.gestao.dizimo.application.service.ResolvedorAcessoDizimoService.ContextoAcessoDizimo;
import br.com.nsfatima.gestao.dizimo.domain.exception.AcessoDizimoNegadoException;
import br.com.nsfatima.gestao.dizimo.domain.exception.DizimoDomainException;
import br.com.nsfatima.gestao.dizimo.domain.exception.SorteioNaoEncontradoException;
import br.com.nsfatima.gestao.dizimo.domain.model.DevolucaoDizimo;
import br.com.nsfatima.gestao.dizimo.domain.model.Dizimista;
import br.com.nsfatima.gestao.dizimo.domain.model.DizimistaId;
import br.com.nsfatima.gestao.dizimo.domain.model.SorteioDizimo;
import br.com.nsfatima.gestao.dizimo.domain.model.SorteioDizimoId;
import br.com.nsfatima.gestao.dizimo.domain.policy.PoliticaElegibilidadeSorteio;
import br.com.nsfatima.gestao.dizimo.domain.policy.PoliticaElegibilidadeSorteio.FiltroElegibilidade;
import br.com.nsfatima.gestao.dizimo.domain.port.DevolucaoDizimoRepository;
import br.com.nsfatima.gestao.dizimo.domain.port.DizimistaRepository;
import br.com.nsfatima.gestao.dizimo.domain.port.SorteioDizimoRepository;
import br.com.nsfatima.gestao.dizimo.domain.type.CriterioElegibilidadeSorteio;
import br.com.nsfatima.gestao.dizimo.domain.type.StatusDevolucao;
import br.com.nsfatima.gestao.dizimo.domain.type.StatusDizimista;
import br.com.nsfatima.gestao.dizimo.domain.type.TipoDevolucao;
import br.com.nsfatima.gestao.fiel.domain.model.FielResumo;
import br.com.nsfatima.gestao.fiel.domain.repository.ConsultaFielResumoPort;
import br.com.nsfatima.gestao.support.application.port.out.AuditoriaPort;
import java.security.SecureRandom;
import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.time.YearMonth;
import java.time.ZoneOffset;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Execução auditada e imparcial ({@link SecureRandom}) de sorteios mensais de lembranças comunitárias
 * entre dizimistas opt-in (LGPD Art. 11, I e CNBB Doc. 106).
 */
@Service
public class GerenciarSorteioDizimoUseCase {

    private final DizimistaRepository dizimistaRepository;
    private final DevolucaoDizimoRepository devolucaoRepository;
    private final SorteioDizimoRepository sorteioRepository;
    private final ConsultaFielResumoPort consultaFiel;
    private final ResolvedorAcessoDizimoService acessoService;
    private final AuditoriaPort auditoria;
    private final Clock clock;
    private final SecureRandom secureRandom = new SecureRandom();
    private final PoliticaElegibilidadeSorteio politicaElegibilidade = new PoliticaElegibilidadeSorteio();

    @Autowired
    public GerenciarSorteioDizimoUseCase(
            DizimistaRepository dizimistaRepository,
            DevolucaoDizimoRepository devolucaoRepository,
            SorteioDizimoRepository sorteioRepository,
            ConsultaFielResumoPort consultaFiel,
            ResolvedorAcessoDizimoService acessoService,
            AuditoriaPort auditoria) {
        this(dizimistaRepository, devolucaoRepository, sorteioRepository, consultaFiel,
                acessoService, auditoria, Clock.systemUTC());
    }

    GerenciarSorteioDizimoUseCase(
            DizimistaRepository dizimistaRepository,
            DevolucaoDizimoRepository devolucaoRepository,
            SorteioDizimoRepository sorteioRepository,
            ConsultaFielResumoPort consultaFiel,
            ResolvedorAcessoDizimoService acessoService,
            AuditoriaPort auditoria,
            Clock clock) {
        this.dizimistaRepository = dizimistaRepository;
        this.devolucaoRepository = devolucaoRepository;
        this.sorteioRepository = sorteioRepository;
        this.consultaFiel = consultaFiel;
        this.acessoService = acessoService;
        this.auditoria = auditoria;
        this.clock = clock;
    }

    @Transactional(readOnly = true)
    public PreviaSorteioDTO preverElegiveis(
            YearMonth competencia,
            UUID unidadeId,
            CriterioElegibilidadeSorteio criterio,
            int excluirMeses) {
        ContextoAcessoDizimo ctx = exigirAcessoLeituraSorteio(unidadeId);
        List<Dizimista> elegiveis = calcularElegiveis(competencia, unidadeId, criterio, excluirMeses, ctx);
        return new PreviaSorteioDTO(
                competencia.toString(),
                criterio,
                excluirMeses,
                elegiveis.size(),
                elegiveis.stream().map(Dizimista::getCodigoDizimista).toList());
    }

    @Transactional
    public SorteioDTO executarSorteio(ExecutarSorteioComando cmd) {
        ContextoAcessoDizimo ctx = exigirExecucaoSorteio(cmd.unidadeTerritorialId());
        List<Dizimista> elegiveis = calcularElegiveis(
                cmd.competencia(), cmd.unidadeTerritorialId(),
                cmd.criterioElegibilidade(), cmd.excluirGanhadoresMeses(), ctx);
        if (elegiveis.isEmpty()) {
            throw new DizimoDomainException(
                    "Não há dizimistas elegíveis com os critérios informados para o sorteio.");
        }
        Dizimista ganhador = elegiveis.get(secureRandom.nextInt(elegiveis.size()));
        FielResumo fiel = consultaFiel.buscarPorId(ganhador.getFielId()).orElse(null);
        String nomeExibicao = ganhador.nomeExibicaoLiturgica(fiel == null ? null : fiel.nome());
        SorteioDizimo salvo = sorteioRepository.salvar(SorteioDizimo.registrar(new SorteioDizimo.NovoSorteio(
                cmd.competencia(),
                cmd.unidadeTerritorialId(),
                cmd.descricaoPresente(),
                cmd.criterioElegibilidade(),
                cmd.excluirGanhadoresMeses(),
                elegiveis.size(),
                ganhador.getId(),
                nomeExibicao,
                Instant.now(clock),
                ctx.actor()
        )));
        auditoria.log(ctx.actor(), "DIZIMO_SORTEIO_REALIZADO", salvo.getId().value().toString(), "OK");
        return toDto(salvo, acessoService.mapaNomesUnidades());
    }

    @Transactional
    public SorteioDTO confirmarEntrega(UUID sorteioId, LocalDate dataEntrega, String observacao) {
        SorteioDizimo sorteio = sorteioRepository.buscarPorId(new SorteioDizimoId(sorteioId))
                .orElseThrow(() -> new SorteioNaoEncontradoException("Sorteio não encontrado."));
        ContextoAcessoDizimo ctx = exigirExecucaoSorteio(sorteio.getUnidadeTerritorialId());
        sorteio.confirmarEntrega(dataEntrega == null ? LocalDate.now(clock) : dataEntrega, ctx.actor(), observacao);
        SorteioDizimo salvo = sorteioRepository.salvar(sorteio);
        auditoria.log(ctx.actor(), "DIZIMO_SORTEIO_ENTREGA_CONFIRMADA", salvo.getId().value().toString(), "OK");
        return toDto(salvo, acessoService.mapaNomesUnidades());
    }

    @Transactional(readOnly = true)
    public List<SorteioDTO> listarHistorico(UUID unidadeId) {
        ContextoAcessoDizimo ctx = acessoService.resolverObrigatorio();
        if (!ctx.decisao().podeVerAniversariantes()) {
            throw new AcessoDizimoNegadoException("Acesso negado ao histórico de sorteios do dízimo.");
        }
        Map<UUID, String> unidades = acessoService.mapaNomesUnidades();
        return sorteioRepository.listarTodos().stream()
                .filter(s -> s.getUnidadeTerritorialId() == null
                        || ctx.decisao().permiteUnidade(s.getUnidadeTerritorialId()))
                .filter(s -> unidadeId == null || unidadeId.equals(s.getUnidadeTerritorialId()))
                .map(s -> toDto(s, unidades))
                .toList();
    }

    private List<Dizimista> calcularElegiveis(
            YearMonth competencia,
            UUID unidadeId,
            CriterioElegibilidadeSorteio criterio,
            int excluirMeses,
            ContextoAcessoDizimo ctx) {
        List<Dizimista> ativos = dizimistaRepository.listarPorStatus(StatusDizimista.ATIVO).stream()
                .filter(d -> ctx.decisao().permiteUnidade(d.getUnidadeTerritorialId()))
                .toList();
        Set<DizimistaId> pagosNaCompetencia = devolucaoRepository.listarPorCompetencia(competencia).stream()
                .filter(d -> d.getStatus() == StatusDevolucao.CONFIRMADA
                        && d.getTipoDevolucao() == TipoDevolucao.MENSAL)
                .map(DevolucaoDizimo::getDizimistaId)
                .collect(Collectors.toSet());
        Instant corte = Instant.now(clock).atZone(ZoneOffset.UTC).minusMonths(Math.max(0, excluirMeses)).toInstant();
        Set<DizimistaId> recentes = excluirMeses > 0 ? sorteioRepository.listarGanhadoresDesde(corte) : Set.of();
        return politicaElegibilidade.filtrarElegiveis(ativos, new FiltroElegibilidade(
                criterio, unidadeId, pagosNaCompetencia, recentes));
    }

    private ContextoAcessoDizimo exigirAcessoLeituraSorteio(UUID unidadeId) {
        ContextoAcessoDizimo ctx = acessoService.resolverObrigatorio();
        if (!ctx.decisao().podeVerAniversariantes()) {
            throw new AcessoDizimoNegadoException("Acesso negado à prévia do sorteio.");
        }
        if (unidadeId != null && !ctx.decisao().permiteUnidade(unidadeId)) {
            throw new AcessoDizimoNegadoException("Comunidade fora do escopo pastoral permitido.");
        }
        return ctx;
    }

    private ContextoAcessoDizimo exigirExecucaoSorteio(UUID unidadeId) {
        ContextoAcessoDizimo ctx = acessoService.resolverObrigatorio();
        if (!ctx.decisao().podeExecutarSorteio()) {
            throw new AcessoDizimoNegadoException(
                    "Apenas Pároco, Secretaria ou Coordenação do Dízimo realizam sorteios.");
        }
        if (unidadeId != null && !ctx.decisao().permiteUnidade(unidadeId)) {
            throw new AcessoDizimoNegadoException("Comunidade fora do escopo pastoral permitido.");
        }
        if (unidadeId == null && !ctx.decisao().escopoGlobalFinanceiro()) {
            throw new AcessoDizimoNegadoException("Selecione uma comunidade do seu escopo para sortear.");
        }
        return ctx;
    }

    private SorteioDTO toDto(SorteioDizimo s, Map<UUID, String> unidades) {
        String unidadeNome = s.getUnidadeTerritorialId() == null
                ? "Toda a Paróquia"
                : unidades.getOrDefault(s.getUnidadeTerritorialId(), "Comunidade");
        return new SorteioDTO(
                s.getId().value(),
                s.getCompetencia().toString(),
                s.getUnidadeTerritorialId(),
                unidadeNome,
                s.getDescricaoPresente(),
                s.getCriterioElegibilidade(),
                s.getExcluirGanhadoresMeses(),
                s.getTotalElegiveis(),
                s.getDizimistaGanhadorId().value(),
                s.getNomeGanhadorExibicao(),
                s.getStatusEntrega(),
                s.getDataEntrega(),
                s.getEntreguePor(),
                s.getObservacaoEntrega(),
                s.getRealizadoEmUtc(),
                s.getRealizadoPor()
        );
    }
}
