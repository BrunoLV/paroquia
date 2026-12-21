package br.com.nsfatima.gestao.catequese.api.v1.controller;

import br.com.nsfatima.gestao.catequese.application.dto.CatequeseModelos.RelatorioGerencialCatequese;
import br.com.nsfatima.gestao.catequese.application.dto.CatequeseModelos.RelatorioSinteticoCatequese;
import br.com.nsfatima.gestao.catequese.application.usecase.ConsultarRelatoriosCatequeseUseCase;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import java.time.LocalDate;
import java.util.UUID;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/** Endpoints REST para relatórios Sintético (anônimo) e Gerencial (acompanhamento) de Catequese. */
@RestController
@RequestMapping("/api/v1/catequese/relatorios")
@PreAuthorize("isAuthenticated()")
@Tag(name = "Catequese - Relatórios",
        description = "Relatório sintético pastoral agregado e relatório gerencial de acompanhamento.")
public class CatequeseRelatorioController {

    private final ConsultarRelatoriosCatequeseUseCase relatoriosUseCase;

    public CatequeseRelatorioController(ConsultarRelatoriosCatequeseUseCase relatoriosUseCase) {
        this.relatoriosUseCase = relatoriosUseCase;
    }

    @GetMapping("/sintetico")
    @Operation(summary = "Gera relatório sintético anual agregado e anônimo de Catequese")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Relatório sintético gerado"),
            @ApiResponse(responseCode = "403", description = "Acesso negado")
    })
    public RelatorioSinteticoCatequese sintetico(
            @RequestParam(required = false) Integer ano,
            @RequestParam(required = false) UUID unidadeId) {
        int anoEfetivo = ano == null ? LocalDate.now().getYear() : ano;
        return relatoriosUseCase.sintetico(anoEfetivo, unidadeId);
    }

    @GetMapping("/gerencial")
    @Operation(summary = "Gera relatório gerencial de acompanhamento (Pároco, Coordenação e Secretaria)")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Relatório gerencial gerado"),
            @ApiResponse(responseCode = "403", description = "Acesso negado")
    })
    public RelatorioGerencialCatequese gerencial(
            @RequestParam(required = false) Integer ano,
            @RequestParam(required = false) UUID unidadeId) {
        int anoEfetivo = ano == null ? LocalDate.now().getYear() : ano;
        return relatoriosUseCase.gerencial(anoEfetivo, unidadeId);
    }
}
