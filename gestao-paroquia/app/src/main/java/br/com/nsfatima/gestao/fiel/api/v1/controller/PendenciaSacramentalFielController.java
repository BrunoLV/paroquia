package br.com.nsfatima.gestao.fiel.api.v1.controller;

import br.com.nsfatima.gestao.fiel.application.usecase.GerenciarPendenciasSacramentaisFielUseCase;
import br.com.nsfatima.gestao.fiel.domain.model.SacramentoDeclarado;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

/** Marcas de pendência de informação sacramental do fiel (declaradas na catequese, ainda não comprovadas). */
@RestController
@RequestMapping("/api/v1/fieis")
@Tag(name = "Pendências Sacramentais de Fiéis", description = "Sacramentos declarados e ainda não comprovados")
public class PendenciaSacramentalFielController {

    private final GerenciarPendenciasSacramentaisFielUseCase useCase;

    public PendenciaSacramentalFielController(GerenciarPendenciasSacramentaisFielUseCase useCase) {
        this.useCase = useCase;
    }

    @GetMapping("/pendencias-sacramentais")
    @PreAuthorize("hasAnyRole('PAROCO', 'BISPO_DIOCESANO', 'SECRETARIA_PAROQUIAL')")
    @Operation(summary = "Lista, por fiel, os sacramentos declarados e ainda não comprovados")
    public Map<UUID, java.util.List<String>> listar() {
        Map<UUID, java.util.List<String>> resposta = new LinkedHashMap<>();
        useCase.listarTodas().forEach((fiel, sacramentos) ->
                resposta.put(fiel, sacramentos.stream().map(SacramentoDeclarado::name).sorted().toList()));
        return resposta;
    }

    @PostMapping("/{id}/pendencias-sacramentais/primeira-eucaristia/confirmacao")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @PreAuthorize("hasAnyRole('PAROCO', 'BISPO_DIOCESANO', 'SECRETARIA_PAROQUIAL')")
    @Operation(summary = "Confirma manualmente a Primeira Eucaristia declarada na catequese")
    public void confirmarPrimeiraEucaristia(@PathVariable UUID id) {
        if (!useCase.confirmarPrimeiraEucaristia(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Não há pendência aberta de Primeira Eucaristia.");
        }
    }
}
