package br.com.nsfatima.gestao.catequese.application.usecase;

import br.com.nsfatima.gestao.catequese.application.dto.CatequeseModelos.AtencaoPastoralItem;
import br.com.nsfatima.gestao.catequese.application.dto.CatequeseModelos.CelebracaoRascunhosItem;
import br.com.nsfatima.gestao.catequese.application.dto.CatequeseModelos.ContagemRotulo;
import br.com.nsfatima.gestao.catequese.application.dto.CatequeseModelos.DiscernimentoPendenteItem;
import br.com.nsfatima.gestao.catequese.application.dto.CatequeseModelos.RelatorioGerencialCatequese;
import br.com.nsfatima.gestao.catequese.application.dto.CatequeseModelos.RelatorioSinteticoCatequese;
import br.com.nsfatima.gestao.catequese.application.dto.CatequeseModelos.ResumoPorComunidade;
import br.com.nsfatima.gestao.catequese.application.dto.CatequeseModelos.TurmaCoberturaItem;
import br.com.nsfatima.gestao.catequese.application.service.ResolvedorAcessoCatequeseService;
import br.com.nsfatima.gestao.catequese.application.service.ResolvedorAcessoCatequeseService.ContextoAcessoCatequese;
import br.com.nsfatima.gestao.catequese.domain.exception.AcessoCatequeseNegadoException;
import br.com.nsfatima.gestao.catequese.domain.model.AgendamentoCelebracaoCatequese;
import br.com.nsfatima.gestao.catequese.domain.model.DiarioBordoCatequese;
import br.com.nsfatima.gestao.catequese.domain.model.DiarioBordoCatequese.PresencaEncontro;
import br.com.nsfatima.gestao.catequese.domain.model.InscricaoCatequese;
import br.com.nsfatima.gestao.catequese.domain.model.TurmaCatequese;
import br.com.nsfatima.gestao.catequese.domain.policy.PoliticaAcompanhamentoFrequencia;
import br.com.nsfatima.gestao.catequese.domain.policy.PoliticaAcompanhamentoFrequencia.ResumoFrequencia;
import br.com.nsfatima.gestao.catequese.domain.port.CelebracaoCatequeseRepository;
import br.com.nsfatima.gestao.catequese.domain.port.DiarioBordoCatequeseRepository;
import br.com.nsfatima.gestao.catequese.domain.port.EncontroTurmaRepository;
import br.com.nsfatima.gestao.catequese.domain.port.InscricaoCatequeseRepository;
import br.com.nsfatima.gestao.catequese.domain.port.TurmaCatequeseRepository;
import br.com.nsfatima.gestao.catequese.domain.type.ModalidadeCatequese;
import br.com.nsfatima.gestao.catequese.domain.type.ModeloItinerario;
import br.com.nsfatima.gestao.catequese.domain.type.StatusInscricaoCatequese;
import br.com.nsfatima.gestao.catequese.domain.type.StatusPresencaEncontro;
import br.com.nsfatima.gestao.catequese.domain.type.StatusTurmaCatequese;
import br.com.nsfatima.gestao.catequese.domain.type.TipoCelebracaoCatequese;
import br.com.nsfatima.gestao.fiel.domain.model.FielResumo;
import br.com.nsfatima.gestao.fiel.domain.repository.ConsultaFielResumoPort;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Gera os relatórios Sintético (100% agregado e anônimo) e Gerencial (acompanhamento pastoral
 * e de governança, restrito a Pároco, Coordenação da Catequese e Secretaria).
 */
@Service
public class ConsultarRelatoriosCatequeseUseCase {

    private static final ZoneId FUSO_PAROQUIA = ZoneId.of("America/Sao_Paulo");
    private static final String COMUNIDADE_PADRAO = "Comunidade";
    private static final String TURMA_PADRAO = "Turma";

    private final TurmaCatequeseRepository turmaRepository;
    private final InscricaoCatequeseRepository inscricaoRepository;
    private final EncontroTurmaRepository encontroRepository;
    private final DiarioBordoCatequeseRepository diarioRepository;
    private final CelebracaoCatequeseRepository celebracaoRepository;
    private final ConsultaFielResumoPort consultaFiel;
    private final ResolvedorAcessoCatequeseService acessoService;
    private final PoliticaAcompanhamentoFrequencia politicaFrequencia = new PoliticaAcompanhamentoFrequencia();

    public ConsultarRelatoriosCatequeseUseCase(
            TurmaCatequeseRepository turmaRepository,
            InscricaoCatequeseRepository inscricaoRepository,
            EncontroTurmaRepository encontroRepository,
            DiarioBordoCatequeseRepository diarioRepository,
            CelebracaoCatequeseRepository celebracaoRepository,
            ConsultaFielResumoPort consultaFiel,
            ResolvedorAcessoCatequeseService acessoService) {
        this.turmaRepository = turmaRepository;
        this.inscricaoRepository = inscricaoRepository;
        this.encontroRepository = encontroRepository;
        this.diarioRepository = diarioRepository;
        this.celebracaoRepository = celebracaoRepository;
        this.consultaFiel = consultaFiel;
        this.acessoService = acessoService;
    }

    @Transactional(readOnly = true)
    public RelatorioSinteticoCatequese sintetico(int ano, UUID unidadeId) {
        ContextoAcessoCatequese ctx = acessoService.resolverObrigatorio();
        if (!ctx.decisao().podeListarVisaoGeral()) {
            throw new AcessoCatequeseNegadoException("Acesso negado ao relatório sintético de Catequese.");
        }
        Map<UUID, String> unidades = acessoService.mapaNomesUnidades();
        List<TurmaCatequese> turmas = filtrarTurmas(ano, unidadeId, ctx);
        List<InscricaoCatequese> inscricoes = filtrarInscricoesAtivas(ano, unidadeId, ctx);
        List<AgendamentoCelebracaoCatequese> celebracoes = filtrarCelebracoes(ano, unidadeId, ctx);

        long emAndamento = turmas.stream().filter(t -> t.status() == StatusTurmaCatequese.EM_ANDAMENTO).count();
        long semItinerario = turmas.stream().filter(TurmaCatequese::semItinerarioVinculado).count();
        long totalCatequistas = turmas.stream()
                .flatMap(t -> t.catequistas().stream())
                .map(c -> c.fielId())
                .distinct()
                .count();

        return new RelatorioSinteticoCatequese(
                ano,
                unidadeId,
                turmas.size(),
                emAndamento,
                semItinerario,
                inscricoes.size(),
                totalCatequistas,
                celebracoes.size(),
                agruparModalidades(inscricoes),
                agruparModelos(turmas),
                agruparComunidades(turmas, inscricoes, celebracoes, unidades),
                agruparCelebracoes(celebracoes));
    }

    @Transactional(readOnly = true)
    public RelatorioGerencialCatequese gerencial(int ano, UUID unidadeId) {
        ContextoAcessoCatequese ctx = acessoService.resolverObrigatorio();
        if (!ctx.decisao().podeVerRelatorioGerencial()) {
            throw new AcessoCatequeseNegadoException(
                    "Relatório gerencial de Catequese restrito a Pároco, Coordenação e Secretaria.");
        }
        Map<UUID, String> unidades = acessoService.mapaNomesUnidades();
        List<TurmaCatequese> turmas = filtrarTurmas(ano, unidadeId, ctx);
        List<InscricaoCatequese> inscricoes = filtrarInscricoesAtivas(ano, unidadeId, ctx);
        List<AgendamentoCelebracaoCatequese> celebracoes = filtrarCelebracoes(ano, unidadeId, ctx);

        Map<UUID, String> nomesTurmas = turmas.stream()
                .collect(Collectors.toMap(TurmaCatequese::id, TurmaCatequese::nome, (a, b) -> a));
        Map<UUID, List<DiarioBordoCatequese>> diariosPorTurma = turmas.stream()
                .collect(Collectors.toMap(TurmaCatequese::id, t -> diarioRepository.listarPorTurma(t.id())));

        List<TurmaCoberturaItem> cobertura = montarCoberturaTurmas(turmas, inscricoes, diariosPorTurma, unidades);
        List<AtencaoPastoralItem> atencao = montarAtencaoPastoral(inscricoes, diariosPorTurma, nomesTurmas, unidades);
        List<DiscernimentoPendenteItem> discernimentos = montarDiscernimentos(inscricoes, nomesTurmas, unidades);
        List<CelebracaoRascunhosItem> sacramentais = montarCelebracoesSacramentais(celebracoes, nomesTurmas);

        long totalSemItinerario = cobertura.stream().filter(TurmaCoberturaItem::semItinerarioVinculado).count();
        long rascunhosPendentes = sacramentais.stream()
                .mapToLong(c -> Math.max(0, c.totalParticipantes() - c.rascunhosGerados()))
                .sum();

        return new RelatorioGerencialCatequese(
                ano,
                unidadeId,
                totalSemItinerario,
                discernimentos.size(),
                atencao.size(),
                rascunhosPendentes,
                cobertura,
                atencao,
                discernimentos,
                sacramentais);
    }

    private List<TurmaCatequese> filtrarTurmas(int ano, UUID unidadeId, ContextoAcessoCatequese ctx) {
        return turmaRepository.listarTodas().stream()
                .filter(t -> t.dataInicio().getYear() == ano)
                .filter(t -> unidadeId == null || unidadeId.equals(t.unidadeTerritorialId()))
                .filter(t -> ctx.decisao().podeVisualizarTurma(t.id()))
                .toList();
    }

    private List<InscricaoCatequese> filtrarInscricoesAtivas(int ano, UUID unidadeId, ContextoAcessoCatequese ctx) {
        return inscricaoRepository.listarTodas().stream()
                .filter(i -> i.status() != StatusInscricaoCatequese.DESLIGADA)
                .filter(i -> i.dataInscricao().getYear() == ano)
                .filter(i -> unidadeId == null || unidadeId.equals(i.unidadeTerritorialId()))
                .filter(i -> i.turmaId() == null || ctx.decisao().podeVisualizarTurma(i.turmaId()))
                .toList();
    }

    private List<AgendamentoCelebracaoCatequese> filtrarCelebracoes(
            int ano, UUID unidadeId, ContextoAcessoCatequese ctx) {
        return celebracaoRepository.listarTodas().stream()
                .filter(c -> c.dataHoraInicioUtc().atZone(FUSO_PAROQUIA).getYear() == ano)
                .filter(c -> unidadeId == null || unidadeId.equals(c.unidadeTerritorialId()))
                .filter(c -> ctx.decisao().podeVisualizarTurma(c.turmaId()))
                .toList();
    }

    private static List<ContagemRotulo> agruparModalidades(List<InscricaoCatequese> inscricoes) {
        Map<ModalidadeCatequese, Long> map = inscricoes.stream()
                .collect(Collectors.groupingBy(InscricaoCatequese::modalidade, Collectors.counting()));
        List<ContagemRotulo> out = new ArrayList<>();
        for (ModalidadeCatequese m : ModalidadeCatequese.values()) {
            out.add(new ContagemRotulo(m.name(), rotuloModalidade(m), map.getOrDefault(m, 0L)));
        }
        return out;
    }

    private static List<ContagemRotulo> agruparModelos(List<TurmaCatequese> turmas) {
        Map<ModeloItinerario, Long> map = turmas.stream()
                .collect(Collectors.groupingBy(TurmaCatequese::modeloItinerario, Collectors.counting()));
        return List.of(
                new ContagemRotulo(ModeloItinerario.IVC_RICA.name(), "IVC / RICA",
                        map.getOrDefault(ModeloItinerario.IVC_RICA, 0L)),
                new ContagemRotulo(ModeloItinerario.PLANEJAMENTO_PROPRIO.name(), "Planejamento Próprio",
                        map.getOrDefault(ModeloItinerario.PLANEJAMENTO_PROPRIO, 0L)));
    }

    private static List<ContagemRotulo> agruparCelebracoes(List<AgendamentoCelebracaoCatequese> celebracoes) {
        Map<TipoCelebracaoCatequese, Long> map = celebracoes.stream()
                .collect(Collectors.groupingBy(AgendamentoCelebracaoCatequese::tipoCelebracao, Collectors.counting()));
        return map.entrySet().stream()
                .map(e -> new ContagemRotulo(e.getKey().name(), e.getKey().name(), e.getValue()))
                .toList();
    }

    private static List<ResumoPorComunidade> agruparComunidades(
            List<TurmaCatequese> turmas,
            List<InscricaoCatequese> inscricoes,
            List<AgendamentoCelebracaoCatequese> celebracoes,
            Map<UUID, String> nomes) {
        Map<UUID, List<TurmaCatequese>> turmasPor = turmas.stream()
                .collect(Collectors.groupingBy(TurmaCatequese::unidadeTerritorialId, LinkedHashMap::new,
                        Collectors.toList()));
        Map<UUID, Long> insPor = inscricoes.stream()
                .collect(Collectors.groupingBy(InscricaoCatequese::unidadeTerritorialId, Collectors.counting()));
        Map<UUID, Long> celPor = celebracoes.stream()
                .collect(Collectors.groupingBy(AgendamentoCelebracaoCatequese::unidadeTerritorialId,
                        Collectors.counting()));
        Set<UUID> ids = new LinkedHashSet<>();
        ids.addAll(turmasPor.keySet());
        ids.addAll(insPor.keySet());
        ids.addAll(celPor.keySet());
        return ids.stream()
                .map(id -> {
                    List<TurmaCatequese> ts = turmasPor.getOrDefault(id, List.of());
                    long semItin = ts.stream().filter(TurmaCatequese::semItinerarioVinculado).count();
                    return new ResumoPorComunidade(
                            id,
                            nomes.getOrDefault(id, COMUNIDADE_PADRAO),
                            ts.size(),
                            semItin,
                            insPor.getOrDefault(id, 0L),
                            celPor.getOrDefault(id, 0L));
                })
                .toList();
    }

    private List<TurmaCoberturaItem> montarCoberturaTurmas(
            List<TurmaCatequese> turmas,
            List<InscricaoCatequese> inscricoes,
            Map<UUID, List<DiarioBordoCatequese>> diariosPorTurma,
            Map<UUID, String> unidades) {
        Map<UUID, Long> ativosPorTurma = inscricoes.stream()
                .filter(i -> i.turmaId() != null)
                .collect(Collectors.groupingBy(InscricaoCatequese::turmaId, Collectors.counting()));
        return turmas.stream()
                .map(t -> {
                    List<DiarioBordoCatequese> diarios = diariosPorTurma.getOrDefault(t.id(), List.of());
                    int conteudos = (int) diarios.stream()
                            .flatMap(d -> d.conteudosTrabalhados().stream())
                            .map(c -> c.encontroConteudoId())
                            .distinct()
                            .count();
                    long agendados = encontroRepository.listarPorTurma(t.id()).size();
                    return new TurmaCoberturaItem(
                            t.id(), t.codigo(), t.nome(), rotuloModalidade(t.modalidade()),
                            unidades.getOrDefault(t.unidadeTerritorialId(), COMUNIDADE_PADRAO),
                            t.semItinerarioVinculado(),
                            ativosPorTurma.getOrDefault(t.id(), 0L),
                            t.capacidadeVagas(),
                            agendados,
                            diarios.size(),
                            conteudos);
                })
                .toList();
    }

    private List<AtencaoPastoralItem> montarAtencaoPastoral(
            List<InscricaoCatequese> inscricoes,
            Map<UUID, List<DiarioBordoCatequese>> diariosPorTurma,
            Map<UUID, String> nomesTurmas,
            Map<UUID, String> unidades) {
        Set<UUID> fielIds = inscricoes.stream().map(InscricaoCatequese::catequizandoFielId).collect(Collectors.toSet());
        Map<UUID, FielResumo> fieis = fielIds.isEmpty() ? Map.of() : consultaFiel.buscarPorIds(fielIds);
        List<AtencaoPastoralItem> lista = new ArrayList<>();
        for (InscricaoCatequese ins : inscricoes) {
            if (ins.turmaId() == null) {
                continue;
            }
            ResumoFrequencia freq = avaliarFrequencia(ins, diariosPorTurma.getOrDefault(ins.turmaId(), List.of()));
            if (!freq.atencaoPastoral()) {
                continue;
            }
            String nome = fieis.containsKey(ins.catequizandoFielId())
                    ? fieis.get(ins.catequizandoFielId()).nome()
                    : "Catequizando";
            lista.add(new AtencaoPastoralItem(
                    ins.id(), nome, nomesTurmas.getOrDefault(ins.turmaId(), TURMA_PADRAO),
                    unidades.getOrDefault(ins.unidadeTerritorialId(), COMUNIDADE_PADRAO),
                    freq.totalEncontros(), freq.faltasConsecutivasAtuais(),
                    freq.percentualParticipacao(), freq.motivoAtencao()));
        }
        return lista;
    }

    private ResumoFrequencia avaliarFrequencia(InscricaoCatequese inscricao, List<DiarioBordoCatequese> diarios) {
        List<DiarioBordoCatequese> ordenados = new ArrayList<>(diarios);
        ordenados.sort(Comparator.comparing(DiarioBordoCatequese::dataAtividade));
        List<StatusPresencaEncontro> historico = new ArrayList<>();
        for (DiarioBordoCatequese diario : ordenados) {
            diario.presencas().stream()
                    .filter(p -> p.inscricaoId().equals(inscricao.id()))
                    .map(PresencaEncontro::statusPresenca)
                    .findFirst()
                    .ifPresent(historico::add);
        }
        return politicaFrequencia.avaliar(historico);
    }

    private List<DiscernimentoPendenteItem> montarDiscernimentos(
            List<InscricaoCatequese> inscricoes,
            Map<UUID, String> nomesTurmas,
            Map<UUID, String> unidades) {
        List<InscricaoCatequese> pendentes = inscricoes.stream()
                .filter(i -> i.status() == StatusInscricaoCatequese.EM_DISCERNIMENTO_ADMISSAO_TARDIA)
                .toList();
        if (pendentes.isEmpty()) {
            return List.of();
        }
        Set<UUID> fielIds = pendentes.stream().map(InscricaoCatequese::catequizandoFielId).collect(Collectors.toSet());
        Map<UUID, FielResumo> fieis = consultaFiel.buscarPorIds(fielIds);
        return pendentes.stream()
                .map(i -> new DiscernimentoPendenteItem(
                        i.id(),
                        fieis.containsKey(i.catequizandoFielId())
                                ? fieis.get(i.catequizandoFielId()).nome()
                                : "Catequizando",
                        i.turmaId() == null ? "Fila de espera" : nomesTurmas.getOrDefault(i.turmaId(), TURMA_PADRAO),
                        unidades.getOrDefault(i.unidadeTerritorialId(), COMUNIDADE_PADRAO),
                        i.dataInscricao().toString(),
                        i.admissaoTardia().motivo()))
                .toList();
    }

    private static List<CelebracaoRascunhosItem> montarCelebracoesSacramentais(
            List<AgendamentoCelebracaoCatequese> celebracoes,
            Map<UUID, String> nomesTurmas) {
        return celebracoes.stream()
                .filter(c -> c.tipoCelebracao().geraAssentoSacramental())
                .map(c -> {
                    int gerados = (int) c.participantes().stream()
                            .filter(p -> p.assentoSacramentalId() != null)
                            .count();
                    return new CelebracaoRascunhosItem(
                            c.id(), c.titulo(), c.tipoCelebracao().name(),
                            nomesTurmas.getOrDefault(c.turmaId(), TURMA_PADRAO),
                            c.dataHoraInicioUtc().atZone(FUSO_PAROQUIA).toLocalDate().toString(),
                            c.participantes().size(), gerados);
                })
                .toList();
    }

    private static String rotuloModalidade(ModalidadeCatequese m) {
        return switch (m) {
            case INFANTIL_EUCARISTIA -> "Infantil / 1ª Eucaristia";
            case PERSEVERANCA -> "Perseverança";
            case CRISMA_JOVENS -> "Crisma de Jovens";
            case ADULTOS_IVC -> "Adultos / IVC";
        };
    }
}
