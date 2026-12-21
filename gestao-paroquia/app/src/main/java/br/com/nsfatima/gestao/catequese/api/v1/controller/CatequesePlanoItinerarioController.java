package br.com.nsfatima.gestao.catequese.api.v1.controller;

import br.com.nsfatima.gestao.catequese.application.dto.CatequeseModelos.ContextoAcessoResumo;
import br.com.nsfatima.gestao.catequese.application.dto.CatequeseModelos.MinistroView;
import br.com.nsfatima.gestao.catequese.application.dto.CatequeseModelos.PlanoView;
import br.com.nsfatima.gestao.catequese.application.dto.CatequeseModelos.SalvarItinerarioComando;
import br.com.nsfatima.gestao.catequese.application.dto.CatequeseModelos.SalvarMinistroComando;
import br.com.nsfatima.gestao.catequese.application.dto.CatequeseModelos.SalvarPlanoComando;
import br.com.nsfatima.gestao.catequese.application.service.ResolvedorAcessoCatequeseService;
import br.com.nsfatima.gestao.catequese.application.usecase.GerenciarItinerarioCatequeticoUseCase;
import br.com.nsfatima.gestao.catequese.application.usecase.GerenciarMinistroCatequistaUseCase;
import br.com.nsfatima.gestao.catequese.application.usecase.GerenciarPlanoCatequeseUseCase;
import br.com.nsfatima.gestao.catequese.domain.model.ItinerarioCatequetico;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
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

/** Endpoints REST para planos de catequese, itinerários catequéticos e ministros catequistas. */
@RestController
@RequestMapping("/api/v1/catequese")
@PreAuthorize("isAuthenticated()")
@Tag(name = "Catequese - Planos, Itinerários e Ministros",
        description = "Gestão pastoral de planos (Cân. 776), itinerários/materiais e ministros catequistas.")
public class CatequesePlanoItinerarioController {

    private final ResolvedorAcessoCatequeseService acessoService;
    private final GerenciarPlanoCatequeseUseCase planoUseCase;
    private final GerenciarItinerarioCatequeticoUseCase itinerarioUseCase;
    private final GerenciarMinistroCatequistaUseCase ministroUseCase;

    public CatequesePlanoItinerarioController(
            ResolvedorAcessoCatequeseService acessoService,
            GerenciarPlanoCatequeseUseCase planoUseCase,
            GerenciarItinerarioCatequeticoUseCase itinerarioUseCase,
            GerenciarMinistroCatequistaUseCase ministroUseCase) {
        this.acessoService = acessoService;
        this.planoUseCase = planoUseCase;
        this.itinerarioUseCase = itinerarioUseCase;
        this.ministroUseCase = ministroUseCase;
    }

    @GetMapping("/acesso")
    @Operation(summary = "Consulta o escopo RBAC/ABAC do usuário autenticado no módulo Catequese")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Escopo resolvido"),
            @ApiResponse(responseCode = "403", description = "Acesso negado (ex.: ADMIN técnico)")
    })
    public ContextoAcessoResumo meuAcesso() {
        return acessoService.resumirAcesso();
    }

    @GetMapping("/planos")
    @Operation(summary = "Lista os planos de catequese")
    @ApiResponse(responseCode = "200", description = "Planos listados com sucesso")
    public List<PlanoView> listarPlanos() {
        return planoUseCase.listar();
    }

    @PostMapping("/planos")
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Cria um novo plano de catequese em rascunho")
    @ApiResponses({
            @ApiResponse(responseCode = "201", description = "Plano criado"),
            @ApiResponse(responseCode = "403", description = "Sem permissão para criar planos")
    })
    public PlanoView criarPlano(@Valid @RequestBody SalvarPlanoComando comando) {
        return planoUseCase.criar(comando);
    }

    @PutMapping("/planos/{id}")
    @Operation(summary = "Atualiza dados de um plano de catequese")
    @ApiResponse(responseCode = "200", description = "Plano atualizado")
    public PlanoView atualizarPlano(@PathVariable UUID id, @Valid @RequestBody SalvarPlanoComando comando) {
        return planoUseCase.atualizar(id, comando);
    }

    @PostMapping("/planos/{id}/homologar")
    @Operation(summary = "Homologa o plano de catequese tornando-o vigente (Pároco/Bispo)")
    @ApiResponse(responseCode = "200", description = "Plano homologado")
    public PlanoView homologarPlano(@PathVariable UUID id) {
        return planoUseCase.homologar(id);
    }

    @PostMapping("/planos/{id}/encerrar")
    @Operation(summary = "Encerra a vigência de um plano de catequese (Pároco/Bispo)")
    @ApiResponse(responseCode = "200", description = "Plano encerrado")
    public PlanoView encerrarPlano(@PathVariable UUID id) {
        return planoUseCase.encerrar(id);
    }

    @GetMapping("/itinerarios")
    @Operation(summary = "Lista itinerários catequéticos com etapas, conteúdos e materiais impressos")
    @ApiResponse(responseCode = "200", description = "Itinerários listados")
    public List<ItinerarioCatequetico> listarItinerarios() {
        return itinerarioUseCase.listar();
    }

    @GetMapping("/itinerarios/{id}")
    @Operation(summary = "Detalha um itinerário catequético")
    @ApiResponse(responseCode = "200", description = "Itinerário encontrado")
    public ItinerarioCatequetico buscarItinerario(@PathVariable UUID id) {
        return itinerarioUseCase.buscarPorId(id);
    }

    @PostMapping("/itinerarios")
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Cadastra um novo itinerário catequético (IVC/RICA ou planejamento próprio)")
    @ApiResponse(responseCode = "201", description = "Itinerário criado")
    public ItinerarioCatequetico criarItinerario(@Valid @RequestBody SalvarItinerarioComando comando) {
        return itinerarioUseCase.criar(comando);
    }

    @PutMapping("/itinerarios/{id}")
    @Operation(summary = "Atualiza itinerário, etapas, conteúdos e materiais didáticos")
    @ApiResponse(responseCode = "200", description = "Itinerário atualizado")
    public ItinerarioCatequetico atualizarItinerario(
            @PathVariable UUID id,
            @Valid @RequestBody SalvarItinerarioComando comando) {
        return itinerarioUseCase.atualizar(id, comando);
    }

    @GetMapping("/ministros")
    @Operation(summary = "Lista Ministros Catequistas instituídos (Antiquum Ministerium)")
    @ApiResponse(responseCode = "200", description = "Ministros listados")
    public List<MinistroView> listarMinistros() {
        return ministroUseCase.listar();
    }

    @PostMapping("/ministros")
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Cadastra um Ministro Catequista instituído")
    @ApiResponse(responseCode = "201", description = "Ministro cadastrado")
    public MinistroView criarMinistro(@Valid @RequestBody SalvarMinistroComando comando) {
        return ministroUseCase.criar(comando);
    }

    @PutMapping("/ministros/{id}")
    @Operation(summary = "Atualiza dados ministeriais e termo de proteção de menores")
    @ApiResponse(responseCode = "200", description = "Ministro atualizado")
    public MinistroView atualizarMinistro(
            @PathVariable UUID id,
            @Valid @RequestBody SalvarMinistroComando comando) {
        return ministroUseCase.atualizar(id, comando);
    }
}
