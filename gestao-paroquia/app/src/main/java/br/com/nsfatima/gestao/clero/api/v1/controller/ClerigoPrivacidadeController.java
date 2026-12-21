package br.com.nsfatima.gestao.clero.api.v1.controller;

import br.com.nsfatima.gestao.clero.api.v1.dto.ClerigoResponse;
import br.com.nsfatima.gestao.clero.application.usecase.GerenciarClerigoUseCase;
import br.com.nsfatima.gestao.clero.application.usecase.GerenciarPrivacidadeClerigoUseCase;
import br.com.nsfatima.gestao.clero.application.usecase.GerenciarPrivacidadeClerigoUseCase.AtualizarPreferenciasComando;
import br.com.nsfatima.gestao.support.application.port.out.ResolvedorAtorPort;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

/**
 * Autoatendimento LGPD de clérigos (paridade estrita com fiéis — Arts. 8º § 5º e 18, V).
 */
@RestController
@RequestMapping("/api/v1/clerigos/meu-perfil")
@Tag(name = "Clero - Privacidade LGPD", description = "Portabilidade e preferências de privacidade do clérigo titular")
public class ClerigoPrivacidadeController {

    private final GerenciarPrivacidadeClerigoUseCase useCase;
    private final GerenciarClerigoUseCase clerigoUseCase;
    private final ResolvedorAtorPort resolvedorAtor;

    public ClerigoPrivacidadeController(
            GerenciarPrivacidadeClerigoUseCase useCase,
            GerenciarClerigoUseCase clerigoUseCase,
            ResolvedorAtorPort resolvedorAtor) {
        this.useCase = useCase;
        this.clerigoUseCase = clerigoUseCase;
        this.resolvedorAtor = resolvedorAtor;
    }

    @GetMapping("/portabilidade")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Exporta todos os dados do clérigo autenticado em formato JSON (Art. 18, V LGPD)")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Dados exportados com sucesso"),
            @ApiResponse(responseCode = "401", description = "Não autenticado"),
            @ApiResponse(responseCode = "404", description = "Clérigo vinculado não encontrado")
    })
    public PortabilidadeClerigoResponse portabilidade() {
        var ctx = resolvedorAtor.resolverObrigatorio();
        UUID clerigoId = useCase.resolverClerigoId(ctx.usuarioId());
        ClerigoResponse dados = clerigoUseCase.obterPorUsuario(ctx.usuarioId());
        Map<String, Object> extras = new LinkedHashMap<>();
        extras.put("encargos", clerigoUseCase.listarEncargos(clerigoId));
        extras.putAll(useCase.exportarExtrasPortabilidade(clerigoId, ctx.actor()));
        return new PortabilidadeClerigoResponse(Instant.now(), dados, extras);
    }

    @GetMapping("/preferencias-privacidade")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Consulta preferências atuais de privacidade do clérigo autenticado")
    public PreferenciasPrivacidadeClerigoResponse obterPreferencias() {
        var ctx = resolvedorAtor.resolverObrigatorio();
        var prefs = useCase.obterPreferencias(ctx.usuarioId());
        return new PreferenciasPrivacidadeClerigoResponse(
                prefs.usoImagemAutorizado(),
                prefs.permitirDivulgacaoAniversario());
    }

    @PatchMapping("/preferencias-privacidade")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Atualiza ou revoga preferências de privacidade do clérigo autenticado (Art. 8º, § 5º)")
    public void atualizarPreferencias(
            @RequestBody PreferenciasPrivacidadeClerigoRequest request,
            HttpServletRequest httpRequest) {
        var ctx = resolvedorAtor.resolverObrigatorio();
        useCase.atualizarPreferencias(new AtualizarPreferenciasComando(
                ctx.usuarioId(),
                request.usoImagemAutorizado(),
                request.permitirDivulgacaoAniversario(),
                httpRequest.getRemoteAddr(),
                httpRequest.getHeader("User-Agent"),
                ctx.actor()));
    }

    /** Payload interoperável de portabilidade do clérigo (LGPD Art. 18, V). */
    public record PortabilidadeClerigoResponse(
            Instant geradoEmUtc,
            ClerigoResponse dadosCadastrais,
            Map<String, Object> dadosAdicionais) {
    }

    /** Estado atual das preferências secundárias de privacidade do clérigo. */
    public record PreferenciasPrivacidadeClerigoResponse(
            boolean usoImagemAutorizado,
            boolean permitirDivulgacaoAniversario) {
    }

    /** Requisição de atualização das preferências secundárias do clérigo. */
    public record PreferenciasPrivacidadeClerigoRequest(
            Boolean usoImagemAutorizado,
            Boolean permitirDivulgacaoAniversario) {
    }
}
