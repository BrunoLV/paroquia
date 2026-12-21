package br.com.nsfatima.gestao.governanca.api.v1.controller;

import br.com.nsfatima.gestao.governanca.application.usecase.GerenciarRipdUseCase;
import br.com.nsfatima.gestao.governanca.application.usecase.GerenciarRipdUseCase.SalvarRipdComando;
import br.com.nsfatima.gestao.governanca.application.usecase.GerenciarRopaUseCase;
import br.com.nsfatima.gestao.governanca.application.usecase.GerenciarRopaUseCase.SalvarRopaComando;
import br.com.nsfatima.gestao.governanca.domain.model.NivelRiscoRipd;
import br.com.nsfatima.gestao.governanca.domain.model.RipdAvaliacao;
import br.com.nsfatima.gestao.governanca.domain.model.RopaOperacao;
import br.com.nsfatima.gestao.governanca.domain.model.StatusRipd;
import br.com.nsfatima.gestao.support.application.port.out.AnonimizacaoTitularSobDemandaPort;
import br.com.nsfatima.gestao.support.application.port.out.AuditoriaPort;
import br.com.nsfatima.gestao.support.application.port.out.RegistroConsentimentoPort.TipoTitular;
import br.com.nsfatima.gestao.support.application.port.out.ResolvedorAtorPort;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

/**
 * Endpoints REST de governança estrutural LGPD: ROPA (Art. 37), RIPD (Art. 38) e eliminação/anonimização
 * imediata sob demanda pelo DPO (Art. 18, VI).
 */
@RestController
@RequestMapping("/api/v1/governanca")
@Tag(name = "Governança LGPD", description = "ROPA, RIPD e execução de anonimização sob demanda")
public class GovernancaLgpdController {

    private final GerenciarRopaUseCase ropaUseCase;
    private final GerenciarRipdUseCase ripdUseCase;
    private final List<AnonimizacaoTitularSobDemandaPort> anonimizadores;
    private final ResolvedorAtorPort resolvedorAtor;
    private final AuditoriaPort auditoria;

    public GovernancaLgpdController(
            GerenciarRopaUseCase ropaUseCase,
            GerenciarRipdUseCase ripdUseCase,
            List<AnonimizacaoTitularSobDemandaPort> anonimizadores,
            ResolvedorAtorPort resolvedorAtor,
            AuditoriaPort auditoria) {
        this.ropaUseCase = ropaUseCase;
        this.ripdUseCase = ripdUseCase;
        this.anonimizadores = anonimizadores == null ? List.of() : List.copyOf(anonimizadores);
        this.resolvedorAtor = resolvedorAtor;
        this.auditoria = auditoria;
    }

    @GetMapping("/ropa")
    @PreAuthorize("hasAnyRole('PAROCO', 'BISPO_DIOCESANO', 'SECRETARIA_PAROQUIAL')")
    @Operation(summary = "Lista o Registro das Operações de Tratamento (ROPA - Art. 37 LGPD)")
    @ApiResponses({@ApiResponse(responseCode = "200", description = "Inventário ROPA recuperado")})
    public List<RopaOperacao> listarRopa() {
        return ropaUseCase.listar();
    }

    @PostMapping("/ropa")
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasAnyRole('PAROCO', 'BISPO_DIOCESANO')")
    @Operation(summary = "Cria uma operação no inventário ROPA")
    public RopaOperacao criarRopa(@RequestBody @Valid SalvarRopaRequest req) {
        String ator = resolvedorAtor.resolverObrigatorio().actor();
        return ropaUseCase.criar(req.paraComando(), ator);
    }

    @PutMapping("/ropa/{id}")
    @PreAuthorize("hasAnyRole('PAROCO', 'BISPO_DIOCESANO')")
    @Operation(summary = "Atualiza uma operação do inventário ROPA")
    public RopaOperacao atualizarRopa(
            @Parameter(description = "Identificador da operação") @PathVariable UUID id,
            @RequestBody @Valid SalvarRopaRequest req) {
        String ator = resolvedorAtor.resolverObrigatorio().actor();
        return ropaUseCase.atualizar(id, req.paraComando(), ator);
    }

    @GetMapping("/ripd")
    @PreAuthorize("hasAnyRole('PAROCO', 'BISPO_DIOCESANO', 'SECRETARIA_PAROQUIAL')")
    @Operation(summary = "Lista os Relatórios de Impacto à Proteção de Dados (RIPD - Art. 38 LGPD)")
    public List<RipdAvaliacao> listarRipd() {
        return ripdUseCase.listar();
    }

    @PostMapping("/ripd")
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasAnyRole('PAROCO', 'BISPO_DIOCESANO')")
    @Operation(summary = "Cria uma avaliação RIPD")
    public RipdAvaliacao criarRipd(@RequestBody @Valid SalvarRipdRequest req) {
        String ator = resolvedorAtor.resolverObrigatorio().actor();
        return ripdUseCase.criar(req.paraComando(), ator);
    }

    @PutMapping("/ripd/{id}")
    @PreAuthorize("hasAnyRole('PAROCO', 'BISPO_DIOCESANO')")
    @Operation(summary = "Atualiza uma avaliação RIPD")
    public RipdAvaliacao atualizarRipd(
            @Parameter(description = "Identificador do RIPD") @PathVariable UUID id,
            @RequestBody @Valid SalvarRipdRequest req) {
        String ator = resolvedorAtor.resolverObrigatorio().actor();
        return ripdUseCase.atualizar(id, req.paraComando(), ator);
    }

    @PostMapping("/dpo/titulares/{titularTipo}/{titularId}/anonimizar")
    @PreAuthorize("hasAnyRole('PAROCO', 'BISPO_DIOCESANO')")
    @Operation(summary = "Executa anonimização imediata sob demanda atendendo solicitação deferida (Art. 18, VI)")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Anonimização executada"),
            @ApiResponse(responseCode = "403", description = "Acesso negado")
    })
    public AnonimizacaoSobDemandaResponse anonimizarTitular(
            @Parameter(description = "FIEL ou CLERIGO") @PathVariable TipoTitular titularTipo,
            @Parameter(description = "Identificador do titular") @PathVariable UUID titularId) {
        String ator = resolvedorAtor.resolverObrigatorio().actor();
        AnonimizacaoTitularSobDemandaPort handler = anonimizadores.stream()
                .filter(a -> a.tipoTitular() == titularTipo)
                .findFirst()
                .orElseThrow(() -> new IllegalArgumentException("Tipo de titular não suportado: " + titularTipo));
        boolean executado = handler.anonimizar(titularId, ator);
        auditoria.log(ator, "ANONIMIZACAO_SOB_DEMANDA_" + titularTipo.name(),
                titularTipo.name().toLowerCase() + ":" + titularId, executado ? "SUCESSO" : "JA_ANONIMIZADO");
        return new AnonimizacaoSobDemandaResponse(titularTipo, titularId, executado);
    }

    /** Contrato de entrada para criação/edição de operação ROPA. */
    public record SalvarRopaRequest(
            @NotBlank String codigo,
            @NotBlank String processo,
            @NotBlank String finalidade,
            @NotBlank String baseLegal,
            @NotBlank String categoriaDados,
            @NotBlank String categoriaTitulares,
            @NotBlank String compartilhamento,
            @NotBlank String prazoGuarda,
            @NotBlank String medidasSeguranca,
            boolean ativo) {

        SalvarRopaComando paraComando() {
            return new SalvarRopaComando(codigo, processo, finalidade, baseLegal, categoriaDados,
                    categoriaTitulares, compartilhamento, prazoGuarda, medidasSeguranca, ativo);
        }
    }

    /** Contrato de entrada para criação/edição de avaliação RIPD. */
    public record SalvarRipdRequest(
            @NotBlank String codigo,
            @NotBlank String titulo,
            @NotBlank String processoRelacionado,
            @NotBlank String dadosSensiveisEnvolvidos,
            boolean envolveMenores,
            @NotNull NivelRiscoRipd nivelRisco,
            @NotBlank String riscosIdentificados,
            @NotBlank String medidasMitigacao,
            String parecerDpo,
            @NotNull StatusRipd status) {

        SalvarRipdComando paraComando() {
            return new SalvarRipdComando(codigo, titulo, processoRelacionado, dadosSensiveisEnvolvidos,
                    envolveMenores, nivelRisco, riscosIdentificados, medidasMitigacao, parecerDpo, status);
        }
    }

    /** Resultado da execução de anonimização imediata sob demanda. */
    public record AnonimizacaoSobDemandaResponse(TipoTitular titularTipo, UUID titularId, boolean anonimizado) {
    }
}
