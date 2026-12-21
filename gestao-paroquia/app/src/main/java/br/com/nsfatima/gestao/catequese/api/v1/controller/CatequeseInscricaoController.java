package br.com.nsfatima.gestao.catequese.api.v1.controller;

import br.com.nsfatima.gestao.catequese.application.dto.CatequeseModelos.CriarInscricaoComando;
import br.com.nsfatima.gestao.catequese.application.dto.CatequeseModelos.DecidirAdmissaoTardiaComando;
import br.com.nsfatima.gestao.catequese.application.dto.CatequeseModelos.InscricaoView;
import br.com.nsfatima.gestao.catequese.application.dto.CatequeseModelos.MinhaCatequeseView;
import br.com.nsfatima.gestao.catequese.application.usecase.GerenciarInscricaoCatequeseUseCase;
import br.com.nsfatima.gestao.catequese.domain.type.StatusInscricaoCatequese;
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

/** Endpoints REST para inscrições, discernimento de admissão tardia e área Minha Catequese. */
@RestController
@RequestMapping("/api/v1/catequese")
@PreAuthorize("isAuthenticated()")
@Tag(name = "Catequese - Inscrições",
        description = "Inscrições vinculadas a fiéis (LGPD Art. 14), discernimento tardio e visão do fiel.")
public class CatequeseInscricaoController {

    private final GerenciarInscricaoCatequeseUseCase inscricaoUseCase;

    public CatequeseInscricaoController(GerenciarInscricaoCatequeseUseCase inscricaoUseCase) {
        this.inscricaoUseCase = inscricaoUseCase;
    }

    @GetMapping("/inscricoes")
    @Operation(summary = "Lista inscrições acessíveis (com DTO minimizado para catequistas)")
    @ApiResponse(responseCode = "200", description = "Inscrições listadas")
    public List<InscricaoView> listarInscricoes(@RequestParam(required = false) UUID turmaId) {
        return inscricaoUseCase.listar(turmaId);
    }

    @GetMapping("/minha-catequese")
    @Operation(summary = "Visão pessoal do fiel com inscrições, próximos encontros e celebrações")
    @ApiResponse(responseCode = "200", description = "Dados pessoais retornados")
    public MinhaCatequeseView minhaCatequese() {
        return inscricaoUseCase.minhaCatequese();
    }

    @PostMapping("/inscricoes")
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Registra nova inscrição (turma iniciada encaminha para discernimento tardio)")
    @ApiResponse(responseCode = "201", description = "Inscrição criada")
    public InscricaoView criarInscricao(@Valid @RequestBody CriarInscricaoComando comando) {
        return inscricaoUseCase.criar(comando);
    }

    @PostMapping("/inscricoes/{id}/discernimento-admissao-tardia")
    @Operation(summary = "Registra decisão colegiada sobre pedido de admissão tardia")
    @ApiResponse(responseCode = "200", description = "Decisão de discernimento registrada")
    public InscricaoView decidirAdmissaoTardia(
            @PathVariable UUID id,
            @Valid @RequestBody DecidirAdmissaoTardiaComando comando) {
        return inscricaoUseCase.decidirAdmissaoTardia(id, comando);
    }

    @PatchMapping("/inscricoes/{id}/status")
    @Operation(summary = "Atualiza o status pastoral da inscrição")
    @ApiResponse(responseCode = "200", description = "Status atualizado")
    public InscricaoView atualizarStatus(
            @PathVariable UUID id,
            @RequestParam StatusInscricaoCatequese status) {
        return inscricaoUseCase.atualizarStatus(id, status);
    }

    @PostMapping("/inscricoes/{id}/transferir-turma")
    @Operation(summary = "Transfere a inscrição para outra turma mantendo o histórico")
    @ApiResponse(responseCode = "200", description = "Inscrição transferida")
    public InscricaoView transferirTurma(@PathVariable UUID id, @RequestParam UUID turmaId) {
        return inscricaoUseCase.transferirTurma(id, turmaId);
    }
}
