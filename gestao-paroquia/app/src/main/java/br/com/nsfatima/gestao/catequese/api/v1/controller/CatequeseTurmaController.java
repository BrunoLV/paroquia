package br.com.nsfatima.gestao.catequese.api.v1.controller;

import br.com.nsfatima.gestao.catequese.application.dto.CatequeseModelos.AgendarEncontroComando;
import br.com.nsfatima.gestao.catequese.application.dto.CatequeseModelos.AlocarCatequistaComando;
import br.com.nsfatima.gestao.catequese.application.dto.CatequeseModelos.DiarioBordoView;
import br.com.nsfatima.gestao.catequese.application.dto.CatequeseModelos.EncontroView;
import br.com.nsfatima.gestao.catequese.application.dto.CatequeseModelos.RegistrarDiarioComando;
import br.com.nsfatima.gestao.catequese.application.dto.CatequeseModelos.ResultadoAlocacaoCatequista;
import br.com.nsfatima.gestao.catequese.application.dto.CatequeseModelos.SalvarTurmaComando;
import br.com.nsfatima.gestao.catequese.application.dto.CatequeseModelos.TurmaView;
import br.com.nsfatima.gestao.catequese.application.usecase.GerenciarAgendaEDiarioTurmaUseCase;
import br.com.nsfatima.gestao.catequese.application.usecase.GerenciarTurmaCatequeseUseCase;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

/** Endpoints REST para turmas, catequistas, agenda vinculada e diário de bordo. */
@RestController
@RequestMapping("/api/v1/catequese")
@PreAuthorize("isAuthenticated()")
@Tag(name = "Catequese - Turmas, Agenda e Diário",
        description = "Gestão de turmas, alocação qualificada de catequistas, agenda sincronizada e diário de bordo.")
public class CatequeseTurmaController {

    private final GerenciarTurmaCatequeseUseCase turmaUseCase;
    private final GerenciarAgendaEDiarioTurmaUseCase agendaDiarioUseCase;

    public CatequeseTurmaController(
            GerenciarTurmaCatequeseUseCase turmaUseCase,
            GerenciarAgendaEDiarioTurmaUseCase agendaDiarioUseCase) {
        this.turmaUseCase = turmaUseCase;
        this.agendaDiarioUseCase = agendaDiarioUseCase;
    }

    @GetMapping("/turmas")
    @Operation(summary = "Lista turmas acessíveis ao ator autenticado")
    @ApiResponse(responseCode = "200", description = "Turmas listadas")
    public List<TurmaView> listarTurmas() {
        return turmaUseCase.listar();
    }

    @GetMapping("/turmas/{id}")
    @Operation(summary = "Detalha uma turma de catequese")
    @ApiResponse(responseCode = "200", description = "Turma encontrada")
    public TurmaView buscarTurma(@PathVariable UUID id) {
        return turmaUseCase.buscarPorId(id);
    }

    @PostMapping("/turmas")
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Abre uma nova turma (modelo explícito e vínculo opcional de itinerário)")
    @ApiResponse(responseCode = "201", description = "Turma criada")
    public TurmaView criarTurma(@Valid @RequestBody SalvarTurmaComando comando) {
        return turmaUseCase.criar(comando);
    }

    @PutMapping("/turmas/{id}")
    @Operation(summary = "Atualiza dados ou vínculo de itinerário da turma")
    @ApiResponse(responseCode = "200", description = "Turma atualizada")
    public TurmaView atualizarTurma(@PathVariable UUID id, @Valid @RequestBody SalvarTurmaComando comando) {
        return turmaUseCase.atualizar(id, comando);
    }

    @PostMapping("/turmas/{id}/catequistas")
    @Operation(summary = "Aloca catequista qualificado (Pastoral da Catequese ou Ministro Catequista)")
    @ApiResponse(responseCode = "200", description = "Catequista alocado")
    public ResultadoAlocacaoCatequista alocarCatequista(
            @PathVariable UUID id,
            @Valid @RequestBody AlocarCatequistaComando comando) {
        return turmaUseCase.alocarCatequista(id, comando);
    }

    @DeleteMapping("/turmas/{id}/catequistas/{fielId}")
    @Operation(summary = "Remove a alocação de um catequista da turma")
    @ApiResponse(responseCode = "200", description = "Alocação removida")
    public TurmaView removerCatequista(@PathVariable UUID id, @PathVariable UUID fielId) {
        return turmaUseCase.removerCatequista(id, fielId);
    }

    @GetMapping("/turmas/{id}/agenda")
    @Operation(summary = "Lista a agenda vinculada da turma")
    @ApiResponse(responseCode = "200", description = "Agenda listada")
    public List<EncontroView> listarAgenda(@PathVariable UUID id) {
        return agendaDiarioUseCase.listarAgenda(id);
    }

    @PostMapping("/turmas/{id}/agenda")
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Agenda encontro/evento (individual ou série semanal) sincronizando com o Calendário")
    @ApiResponse(responseCode = "201", description = "Encontro(s) agendado(s)")
    public List<EncontroView> agendarEncontro(
            @PathVariable UUID id,
            @Valid @RequestBody AgendarEncontroComando comando) {
        return agendaDiarioUseCase.agendarEncontros(id, comando);
    }

    @PostMapping("/encontros/{encontroId}/cancelar")
    @Operation(summary = "Cancela um encontro da turma e seu evento/reservas no Calendário")
    @ApiResponse(responseCode = "200", description = "Encontro cancelado")
    public EncontroView cancelarEncontro(
            @PathVariable UUID encontroId,
            @RequestParam(required = false) String motivo) {
        return agendaDiarioUseCase.cancelarEncontro(encontroId, motivo);
    }

    @GetMapping("/turmas/{id}/diario-bordo")
    @Operation(summary = "Lista entradas do diário de bordo da turma")
    @ApiResponse(responseCode = "200", description = "Diário listado")
    public List<DiarioBordoView> listarDiario(@PathVariable UUID id) {
        return agendaDiarioUseCase.listarDiario(id);
    }

    @PostMapping("/turmas/{id}/diario-bordo")
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Registra atividade realizada, cobertura flexível do itinerário e presenças")
    @ApiResponse(responseCode = "201", description = "Registro salvo no diário")
    public DiarioBordoView registrarDiario(
            @PathVariable UUID id,
            @Valid @RequestBody RegistrarDiarioComando comando) {
        return agendaDiarioUseCase.registrarDiario(id, comando);
    }
}
