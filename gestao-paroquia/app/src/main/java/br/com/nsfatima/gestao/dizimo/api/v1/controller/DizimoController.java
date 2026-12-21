package br.com.nsfatima.gestao.dizimo.api.v1.controller;

import br.com.nsfatima.gestao.dizimo.api.v1.dto.DizimoRequests.AlterarStatusDizimistaRequest;
import br.com.nsfatima.gestao.dizimo.api.v1.dto.DizimoRequests.AtualizarPreferenciasMeuDizimoRequest;
import br.com.nsfatima.gestao.dizimo.api.v1.dto.DizimoRequests.AtualizarDizimistaRequest;
import br.com.nsfatima.gestao.dizimo.api.v1.dto.DizimoRequests.CadastrarDizimistaRequest;
import br.com.nsfatima.gestao.dizimo.api.v1.dto.DizimoRequests.ConfirmarEntregaSorteioRequest;
import br.com.nsfatima.gestao.dizimo.api.v1.dto.DizimoRequests.EstornarDevolucaoRequest;
import br.com.nsfatima.gestao.dizimo.api.v1.dto.DizimoRequests.ExecutarSorteioRequest;
import br.com.nsfatima.gestao.dizimo.api.v1.dto.DizimoRequests.RegistrarDevolucaoRequest;
import br.com.nsfatima.gestao.dizimo.application.dto.DizimoModelos.AniversarianteDTO;
import br.com.nsfatima.gestao.dizimo.application.dto.DizimoModelos.AssiduidadeResumoDTO;
import br.com.nsfatima.gestao.dizimo.application.dto.DizimoModelos.AtualizarDizimistaComando;
import br.com.nsfatima.gestao.dizimo.application.dto.DizimoModelos.CadastrarDizimistaComando;
import br.com.nsfatima.gestao.dizimo.application.dto.DizimoModelos.DevolucaoDTO;
import br.com.nsfatima.gestao.dizimo.application.dto.DizimoModelos.DizimistaDetalheDTO;
import br.com.nsfatima.gestao.dizimo.application.dto.DizimoModelos.DizimistaResumoDTO;
import br.com.nsfatima.gestao.dizimo.application.dto.DizimoModelos.ExecutarSorteioComando;
import br.com.nsfatima.gestao.dizimo.application.dto.DizimoModelos.FiltroDevolucoes;
import br.com.nsfatima.gestao.dizimo.application.dto.DizimoModelos.MeuDizimoDTO;
import br.com.nsfatima.gestao.dizimo.application.dto.DizimoModelos.PreviaSorteioDTO;
import br.com.nsfatima.gestao.dizimo.application.dto.DizimoModelos.RegistrarDevolucaoComando;
import br.com.nsfatima.gestao.dizimo.application.dto.DizimoModelos.RelatorioGerencialDTO;
import br.com.nsfatima.gestao.dizimo.application.dto.DizimoModelos.RelatorioSinteticoDTO;
import br.com.nsfatima.gestao.dizimo.application.dto.DizimoModelos.SorteioDTO;
import br.com.nsfatima.gestao.dizimo.application.usecase.ConsultarAniversariantesDizimoUseCase;
import br.com.nsfatima.gestao.dizimo.application.usecase.ConsultarAssiduidadeDizimoUseCase;
import br.com.nsfatima.gestao.dizimo.application.usecase.ConsultarMeuDizimoUseCase;
import br.com.nsfatima.gestao.dizimo.application.usecase.ConsultarRelatoriosDizimoUseCase;
import br.com.nsfatima.gestao.dizimo.application.usecase.GerenciarDevolucaoDizimoUseCase;
import br.com.nsfatima.gestao.dizimo.application.usecase.GerenciarDizimistaUseCase;
import br.com.nsfatima.gestao.dizimo.application.usecase.GerenciarSorteioDizimoUseCase;
import br.com.nsfatima.gestao.dizimo.domain.exception.DizimoDomainException;
import br.com.nsfatima.gestao.dizimo.domain.type.CriterioElegibilidadeSorteio;
import br.com.nsfatima.gestao.dizimo.domain.type.MeioDevolucao;
import br.com.nsfatima.gestao.dizimo.domain.type.StatusDevolucao;
import br.com.nsfatima.gestao.dizimo.domain.type.StatusDizimista;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.time.YearMonth;
import java.time.format.DateTimeParseException;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Component;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

/**
 * Endpoints REST do módulo Dízimo sob proteção RBAC/ABAC canônica e LGPD (sem exclusão física de devoluções).
 */
@RestController
@RequestMapping("/api/v1/dizimo")
@PreAuthorize("isAuthenticated()")
@Tag(name = "Dízimo", description = "Gestão pastoral de dizimistas, devoluções, assiduidade, aniversariantes, sorteios e relatórios")
public class DizimoController {

    private final GerenciarDizimistaUseCase dizimistaUseCase;
    private final GerenciarDevolucaoDizimoUseCase devolucaoUseCase;
    private final ConsultarAssiduidadeDizimoUseCase assiduidadeUseCase;
    private final ConsultarAniversariantesDizimoUseCase aniversariantesUseCase;
    private final GerenciarSorteioDizimoUseCase sorteioUseCase;
    private final ConsultarRelatoriosDizimoUseCase relatoriosUseCase;
    private final ConsultarMeuDizimoUseCase meuDizimoUseCase;

    public DizimoController(DizimoUseCases useCases) {
        this.dizimistaUseCase = useCases.dizimista();
        this.devolucaoUseCase = useCases.devolucao();
        this.assiduidadeUseCase = useCases.assiduidade();
        this.aniversariantesUseCase = useCases.aniversariantes();
        this.sorteioUseCase = useCases.sorteio();
        this.relatoriosUseCase = useCases.relatorios();
        this.meuDizimoUseCase = useCases.meuDizimo();
    }

    @GetMapping("/dizimistas")
    @Operation(summary = "Lista dizimistas no escopo autorizado (DTO segregado por alçada)")
    @ApiResponses({@ApiResponse(responseCode = "200", description = "Lista recuperada"),
            @ApiResponse(responseCode = "403", description = "Acesso negado")})
    public List<DizimistaResumoDTO> listarDizimistas(
            @Parameter(description = "Filtrar por status") @RequestParam(required = false) StatusDizimista status,
            @Parameter(description = "Filtrar por comunidade/matriz") @RequestParam(required = false) UUID unidadeId,
            @Parameter(description = "Busca por nome, código ou comunidade") @RequestParam(required = false) String busca) {
        return dizimistaUseCase.listar(status, unidadeId, busca);
    }

    @GetMapping("/dizimistas/{id}")
    @Operation(summary = "Obtém ficha do dizimista, grade de assiduidade 12 meses e devoluções")
    @ApiResponses({@ApiResponse(responseCode = "200", description = "Detalhe recuperado"),
            @ApiResponse(responseCode = "404", description = "Dizimista não encontrado")})
    public DizimistaDetalheDTO detalharDizimista(@PathVariable UUID id) {
        return dizimistaUseCase.detalhar(id);
    }

    @PostMapping("/dizimistas")
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Cadastra um fiel como dizimista mediante consentimento específico LGPD")
    @ApiResponses({@ApiResponse(responseCode = "201", description = "Dizimista cadastrado"),
            @ApiResponse(responseCode = "422", description = "Regra de domínio violada")})
    public DizimistaResumoDTO cadastrarDizimista(@RequestBody @Valid CadastrarDizimistaRequest req) {
        return dizimistaUseCase.cadastrar(new CadastrarDizimistaComando(
                req.fielId(), req.unidadeTerritorialId(), req.nomeParaIntencao(),
                req.dataAniversarioMatrimonio(), req.diaPreferencial(), req.valorCompromisso(),
                req.meioPreferencial(), req.dataAdesao(), req.consentimentoAceito(),
                req.autorizarIntencaoAniversario(), req.autorizarParticipacaoSorteio()));
    }

    @PutMapping("/dizimistas/{id}")
    @Operation(summary = "Atualiza dados cadastrais e preferências do dizimista")
    @ApiResponses({@ApiResponse(responseCode = "200", description = "Dizimista atualizado")})
    public DizimistaResumoDTO atualizarDizimista(
            @PathVariable UUID id,
            @RequestBody @Valid AtualizarDizimistaRequest req) {
        return dizimistaUseCase.atualizar(id, new AtualizarDizimistaComando(
                req.unidadeTerritorialId(), req.nomeParaIntencao(), req.dataAniversarioMatrimonio(),
                req.diaPreferencial(), req.valorCompromisso(), req.meioPreferencial(),
                req.autorizarIntencaoAniversario(), req.autorizarParticipacaoSorteio()));
    }

    @PatchMapping("/dizimistas/{id}/status")
    @Operation(summary = "Altera status cadastral do dizimista (ATIVO, PAUSADO, ENCERRADO)")
    public DizimistaResumoDTO alterarStatusDizimista(
            @PathVariable UUID id,
            @RequestBody @Valid AlterarStatusDizimistaRequest req) {
        return dizimistaUseCase.alterarStatus(id, req.status(), req.motivo());
    }

    @GetMapping("/devolucoes")
    @Operation(summary = "Lista devoluções de dízimo filtráveis por competência, comunidade, meio e status")
    public List<DevolucaoDTO> listarDevolucoes(
            @RequestParam(required = false) String competencia,
            @RequestParam(required = false) UUID unidadeId,
            @RequestParam(required = false) UUID dizimistaId,
            @RequestParam(required = false) MeioDevolucao meioPagamento,
            @RequestParam(required = false) StatusDevolucao status) {
        YearMonth ym = competencia == null || competencia.isBlank() ? null : parseCompetencia(competencia);
        return devolucaoUseCase.listar(new FiltroDevolucoes(ym, unidadeId, dizimistaId, meioPagamento, status));
    }

    @PostMapping("/devolucoes")
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Registra nova devolução voluntária de dízimo emitindo número de recibo")
    public DevolucaoDTO registrarDevolucao(@RequestBody @Valid RegistrarDevolucaoRequest req) {
        return devolucaoUseCase.registrar(new RegistrarDevolucaoComando(
                req.dizimistaId(), parseCompetencia(req.competencia()), req.tipoDevolucao(),
                req.valor(), req.dataDevolucao(), req.meioPagamento(),
                req.unidadeTerritorialId(), req.observacaoInterna()));
    }

    @PostMapping("/devolucoes/{id}/estornar")
    @Operation(summary = "Estorna formalmente uma devolução (sem exclusão física — Cân. 1284)")
    public DevolucaoDTO estornarDevolucao(
            @PathVariable UUID id,
            @RequestBody @Valid EstornarDevolucaoRequest req) {
        return devolucaoUseCase.estornar(id, req.motivo());
    }

    @GetMapping("/assiduidade")
    @Operation(summary = "Consulta KPIs de cobertura e lista de dizimistas sem devolução na competência")
    public AssiduidadeResumoDTO consultarAssiduidade(
            @RequestParam String competencia,
            @RequestParam(required = false) UUID unidadeId,
            @RequestParam(defaultValue = "false") boolean apenasSemDevolucao,
            @RequestParam(required = false) String busca) {
        return assiduidadeUseCase.consultar(parseCompetencia(competencia), unidadeId, apenasSemDevolucao, busca);
    }

    @GetMapping("/aniversariantes")
    @Operation(summary = "Lista litúrgica de dizimistas aniversariantes do mês (natalício e matrimônio)")
    public List<AniversarianteDTO> listarAniversariantes(
            @RequestParam int mes,
            @RequestParam(required = false) UUID unidadeId) {
        return aniversariantesUseCase.listarPorMes(mes, unidadeId);
    }

    @GetMapping("/sorteios/elegiveis")
    @Operation(summary = "Pré-visualiza contagem e códigos de dizimistas elegíveis ao sorteio mensal")
    public PreviaSorteioDTO preverSorteio(
            @RequestParam String competencia,
            @RequestParam(required = false) UUID unidadeId,
            @RequestParam(defaultValue = "COM_DEVOLUCAO_NA_COMPETENCIA") CriterioElegibilidadeSorteio criterio,
            @RequestParam(defaultValue = "12") int excluirGanhadoresMeses) {
        return sorteioUseCase.preverElegiveis(
                parseCompetencia(competencia), unidadeId, criterio, excluirGanhadoresMeses);
    }

    @GetMapping("/sorteios")
    @Operation(summary = "Lista histórico de sorteios mensais de lembranças comunitárias")
    public List<SorteioDTO> listarSorteios(@RequestParam(required = false) UUID unidadeId) {
        return sorteioUseCase.listarHistorico(unidadeId);
    }

    @PostMapping("/sorteios")
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Executa sorteio mensal auditável (SecureRandom) entre dizimistas elegíveis")
    public SorteioDTO executarSorteio(@RequestBody @Valid ExecutarSorteioRequest req) {
        return sorteioUseCase.executarSorteio(new ExecutarSorteioComando(
                parseCompetencia(req.competencia()), req.unidadeTerritorialId(),
                req.descricaoPresente(), req.criterioElegibilidade(), req.excluirGanhadoresMeses()));
    }

    @PatchMapping("/sorteios/{id}/entrega")
    @Operation(summary = "Confirma a entrega da lembrança comunitária ao dizimista sorteado")
    public SorteioDTO confirmarEntrega(
            @PathVariable UUID id,
            @RequestBody(required = false) ConfirmarEntregaSorteioRequest req) {
        ConfirmarEntregaSorteioRequest body = req == null ? new ConfirmarEntregaSorteioRequest(null, null) : req;
        return sorteioUseCase.confirmarEntrega(id, body.dataEntrega(), body.observacao());
    }

    @GetMapping("/relatorios/sintetico")
    @Operation(summary = "Relatório sintético 100% agregado e anônimo (Prestação de Contas — Cân. 1287 §2)")
    public RelatorioSinteticoDTO relatorioSintetico(
            @RequestParam int ano,
            @RequestParam(required = false) UUID unidadeId) {
        return relatoriosUseCase.gerarRelatorioSintetico(ano, unidadeId);
    }

    @GetMapping("/relatorios/gerencial")
    @Operation(summary = "Relatório gerencial restrito a Pároco, Bispo, Secretaria e CAEP (Cân. 537 / LGPD)")
    public RelatorioGerencialDTO relatorioGerencial(
            @RequestParam String competencia,
            @RequestParam(required = false) UUID unidadeId) {
        return relatoriosUseCase.gerarRelatorioGerencial(parseCompetencia(competencia), unidadeId);
    }

    @GetMapping("/meu-dizimo")
    @Operation(summary = "Autoatendimento exclusivo do fiel titular (LGPD Art. 18)")
    public MeuDizimoDTO meuDizimo() {
        return meuDizimoUseCase.consultar();
    }

    @PatchMapping("/meu-dizimo/preferencias")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Operation(summary = "Atualiza ou revoga opt-ins de aniversário e sorteio do titular (LGPD Art. 8º, § 5º)")
    public void atualizarPreferenciasMeuDizimo(
            @RequestBody @Valid AtualizarPreferenciasMeuDizimoRequest request) {
        meuDizimoUseCase.atualizarPreferencias(
                request.autorizarIntencaoAniversario(),
                request.autorizarParticipacaoSorteio(),
                request.nomeParaIntencao());
    }

    private YearMonth parseCompetencia(String valor) {
        try {
            return YearMonth.parse(valor.trim());
        } catch (DateTimeParseException ex) {
            throw new DizimoDomainException("Competência inválida. Utilize o formato AAAA-MM.", ex);
        }
    }

    /** Agrupa os casos de uso injetados no controller mantendo o construtor enxuto. */
    @Component
    public record DizimoUseCases(
            GerenciarDizimistaUseCase dizimista,
            GerenciarDevolucaoDizimoUseCase devolucao,
            ConsultarAssiduidadeDizimoUseCase assiduidade,
            ConsultarAniversariantesDizimoUseCase aniversariantes,
            GerenciarSorteioDizimoUseCase sorteio,
            ConsultarRelatoriosDizimoUseCase relatorios,
            ConsultarMeuDizimoUseCase meuDizimo
    ) {
    }
}
