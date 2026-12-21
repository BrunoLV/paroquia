package br.com.nsfatima.gestao.dizimo.application.usecase;

import br.com.nsfatima.gestao.dizimo.application.dto.DizimoModelos.DevolucaoDTO;
import br.com.nsfatima.gestao.dizimo.application.dto.DizimoModelos.DizimistaResumoDTO;
import br.com.nsfatima.gestao.dizimo.application.dto.DizimoModelos.MeuDizimoDTO;
import br.com.nsfatima.gestao.dizimo.application.dto.DizimoModelos.RelatorioSinteticoDTO;
import br.com.nsfatima.gestao.dizimo.application.service.ResolvedorAcessoDizimoService;
import br.com.nsfatima.gestao.dizimo.application.service.ResolvedorAcessoDizimoService.ContextoAcessoDizimo;
import br.com.nsfatima.gestao.dizimo.domain.exception.DizimistaNaoEncontradoException;
import br.com.nsfatima.gestao.dizimo.domain.model.DevolucaoDizimo;
import br.com.nsfatima.gestao.dizimo.domain.model.Dizimista;
import br.com.nsfatima.gestao.dizimo.domain.policy.PoliticaAssiduidadeDizimista;
import br.com.nsfatima.gestao.dizimo.domain.policy.PoliticaAssiduidadeDizimista.ResultadoAssiduidade;
import br.com.nsfatima.gestao.dizimo.domain.port.DevolucaoDizimoRepository;
import br.com.nsfatima.gestao.dizimo.domain.port.DizimistaRepository;
import br.com.nsfatima.gestao.fiel.domain.model.FielResumo;
import br.com.nsfatima.gestao.fiel.domain.repository.ConsultaFielResumoPort;
import java.time.Clock;
import java.time.YearMonth;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Autoatendimento exclusivo do fiel titular ("Meu Dízimo" — LGPD Art. 18 e Cân. 1287 §2).
 */
@Service
public class ConsultarMeuDizimoUseCase {

    private final DizimistaRepository dizimistaRepository;
    private final DevolucaoDizimoRepository devolucaoRepository;
    private final ConsultaFielResumoPort consultaFiel;
    private final GerenciarDizimistaUseCase dizimistaUseCase;
    private final ConsultarRelatoriosDizimoUseCase relatoriosUseCase;
    private final ResolvedorAcessoDizimoService acessoService;
    private final Clock clock;
    private final PoliticaAssiduidadeDizimista politicaAssiduidade = new PoliticaAssiduidadeDizimista();

    @Autowired
    public ConsultarMeuDizimoUseCase(
            DizimistaRepository dizimistaRepository,
            DevolucaoDizimoRepository devolucaoRepository,
            ConsultaFielResumoPort consultaFiel,
            GerenciarDizimistaUseCase dizimistaUseCase,
            ConsultarRelatoriosDizimoUseCase relatoriosUseCase,
            ResolvedorAcessoDizimoService acessoService) {
        this(dizimistaRepository, devolucaoRepository, consultaFiel, dizimistaUseCase,
                relatoriosUseCase, acessoService, Clock.systemUTC());
    }

    ConsultarMeuDizimoUseCase(
            DizimistaRepository dizimistaRepository,
            DevolucaoDizimoRepository devolucaoRepository,
            ConsultaFielResumoPort consultaFiel,
            GerenciarDizimistaUseCase dizimistaUseCase,
            ConsultarRelatoriosDizimoUseCase relatoriosUseCase,
            ResolvedorAcessoDizimoService acessoService,
            Clock clock) {
        this.dizimistaRepository = dizimistaRepository;
        this.devolucaoRepository = devolucaoRepository;
        this.consultaFiel = consultaFiel;
        this.dizimistaUseCase = dizimistaUseCase;
        this.relatoriosUseCase = relatoriosUseCase;
        this.acessoService = acessoService;
        this.clock = clock;
    }

    @Transactional(readOnly = true)
    public MeuDizimoDTO consultar() {
        ContextoAcessoDizimo ctx = acessoService.resolverObrigatorio();
        YearMonth atual = YearMonth.now(clock);
        RelatorioSinteticoDTO sintetico = relatoriosUseCase.compilarSintetico(atual.getYear(), null);
        if (ctx.fielId() == null) {
            return new MeuDizimoDTO(false, null, Map.of(), List.of(), sintetico);
        }
        Optional<Dizimista> opt = dizimistaRepository.buscarPorFielId(ctx.fielId());
        if (opt.isEmpty()) {
            return new MeuDizimoDTO(false, null, Map.of(), List.of(), sintetico);
        }
        Dizimista dizimista = opt.get();
        FielResumo fiel = consultaFiel.buscarPorId(ctx.fielId()).orElse(null);
        List<DevolucaoDizimo> devolucoes = devolucaoRepository.listarPorDizimista(dizimista.getId());
        Map<UUID, String> unidades = acessoService.mapaNomesUnidades();
        ResultadoAssiduidade assid = politicaAssiduidade.avaliar(dizimista, devolucoes, atual);
        DizimistaResumoDTO resumoBase = dizimistaUseCase.montarResumo(
                dizimista, fiel, devolucoes, unidades, atual, ctx);
        DizimistaResumoDTO resumoTitular = new DizimistaResumoDTO(
                resumoBase.id(), resumoBase.fielId(), resumoBase.codigoDizimista(), resumoBase.nomeExibicao(),
                resumoBase.nomeParaIntencao(), resumoBase.unidadeTerritorialId(), resumoBase.unidadeNome(),
                resumoBase.dataAniversarioMatrimonio(), resumoBase.dataNascimento(), resumoBase.emailContato(),
                resumoBase.celularContato(), resumoBase.diaPreferencial(), dizimista.getValorCompromisso(),
                resumoBase.meioPreferencial(), resumoBase.status(), resumoBase.dataAdesao(),
                resumoBase.autorizarIntencaoAniversario(), resumoBase.autorizarParticipacaoSorteio(),
                resumoBase.permitirDivulgacaoAniversarioFiel(), resumoBase.motivoStatus(),
                resumoBase.devolveuNaCompetencia(), resumoBase.mesesConsecutivosSemDevolucao(),
                resumoBase.situacaoAssiduidade(), true);
        List<DevolucaoDTO> devDtos = devolucoes.stream()
                .map(d -> new DevolucaoDTO(
                        d.getId().value(), dizimista.getId().value(), dizimista.getCodigoDizimista(),
                        resumoTitular.nomeExibicao(), d.getCompetencia().toString(), d.getTipoDevolucao(),
                        d.getValor(), d.getDataDevolucao(), d.getMeioPagamento(), d.getUnidadeTerritorialId(),
                        unidades.getOrDefault(d.getUnidadeTerritorialId(), "Comunidade"),
                        d.getNumeroRecibo(), d.getStatus(), d.getObservacaoInterna(),
                        d.getMotivoEstorno(), d.getEstornadoEmUtc(), d.getEstornadoPor(), false))
                .toList();
        return new MeuDizimoDTO(true, resumoTitular, assid.historico12Meses(), devDtos, sintetico);
    }

    /** Permite ao próprio fiel titular ligar/desligar opt-ins de aniversário e sorteio (LGPD Art. 8º, § 5º). */
    @Transactional
    public void atualizarPreferencias(
            boolean autorizarIntencaoAniversario,
            boolean autorizarParticipacaoSorteio,
            String nomeParaIntencao) {
        ContextoAcessoDizimo ctx = acessoService.resolverObrigatorio();
        if (ctx.fielId() == null) {
            throw new DizimistaNaoEncontradoException("Nenhum fiel vinculado ao usuário autenticado.");
        }
        Dizimista dizimista = dizimistaRepository.buscarPorFielId(ctx.fielId())
                .orElseThrow(() -> new DizimistaNaoEncontradoException("Você não possui cadastro de dizimista."));
        dizimista.atualizarPreferenciasTitular(
                autorizarIntencaoAniversario, autorizarParticipacaoSorteio, nomeParaIntencao);
        dizimistaRepository.salvar(dizimista);
    }
}
