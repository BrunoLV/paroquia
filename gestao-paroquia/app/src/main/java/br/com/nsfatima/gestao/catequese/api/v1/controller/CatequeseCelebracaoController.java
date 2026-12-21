package br.com.nsfatima.gestao.catequese.api.v1.controller;

import br.com.nsfatima.gestao.catequese.application.dto.CatequeseModelos.AgendarCelebracaoComando;
import br.com.nsfatima.gestao.catequese.application.dto.CatequeseModelos.CelebracaoView;
import br.com.nsfatima.gestao.catequese.application.dto.CatequeseModelos.ResultadoGeracaoRascunhos;
import br.com.nsfatima.gestao.catequese.application.usecase.GerenciarCelebracaoCatequeseUseCase;
import br.com.nsfatima.gestao.catequese.domain.type.StatusCelebracaoCatequese;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

/** Endpoints REST para agendamento de sacramentos e ritos catecumenais nas turmas. */
@RestController
@RequestMapping("/api/v1/catequese/celebracoes")
@PreAuthorize("isAuthenticated()")
@Tag(name = "Catequese - Celebrações e Sacramentos",
        description = "Agendamento de sacramentos/ritos e geração assistida de rascunhos em Sacramentos.")
public class CatequeseCelebracaoController {

    private final GerenciarCelebracaoCatequeseUseCase celebracaoUseCase;

    public CatequeseCelebracaoController(GerenciarCelebracaoCatequeseUseCase celebracaoUseCase) {
        this.celebracaoUseCase = celebracaoUseCase;
    }

    @GetMapping
    @Operation(summary = "Lista celebrações e ritos agendados")
    @ApiResponse(responseCode = "200", description = "Celebrações listadas")
    public List<CelebracaoView> listar(@RequestParam(required = false) UUID turmaId) {
        return celebracaoUseCase.listar(turmaId);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Agenda celebração ou rito catecumenal sincronizado com o Calendário")
    @ApiResponse(responseCode = "201", description = "Celebração agendada")
    public CelebracaoView agendar(@Valid @RequestBody AgendarCelebracaoComando comando) {
        return celebracaoUseCase.agendar(comando);
    }

    @PatchMapping("/{id}/status")
    @Operation(summary = "Atualiza o status da celebração (ex.: CONFIRMADA, REALIZADA, CANCELADA)")
    @ApiResponse(responseCode = "200", description = "Status atualizado")
    public CelebracaoView atualizarStatus(
            @PathVariable UUID id,
            @RequestParam StatusCelebracaoCatequese status) {
        return celebracaoUseCase.atualizarStatus(id, status);
    }

    @PostMapping("/{id}/gerar-rascunhos-sacramentos")
    @Operation(summary = "Gera rascunhos (DRAFT) em Sacramentos para Batismo ou Confirmação (Cân. 535)")
    @ApiResponse(responseCode = "200", description = "Rascunhos gerados")
    public ResultadoGeracaoRascunhos gerarRascunhos(@PathVariable UUID id) {
        return celebracaoUseCase.gerarRascunhosSacramentos(id);
    }
}
