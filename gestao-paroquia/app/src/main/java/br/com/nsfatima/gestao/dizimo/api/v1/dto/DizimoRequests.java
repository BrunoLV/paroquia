package br.com.nsfatima.gestao.dizimo.api.v1.dto;

import br.com.nsfatima.gestao.dizimo.domain.type.CriterioElegibilidadeSorteio;
import br.com.nsfatima.gestao.dizimo.domain.type.MeioDevolucao;
import br.com.nsfatima.gestao.dizimo.domain.type.StatusDizimista;
import br.com.nsfatima.gestao.dizimo.domain.type.TipoDevolucao;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

/** Contratos de entrada HTTP validados (Bean Validation) do módulo Dízimo. */
public interface DizimoRequests {

    public record CadastrarDizimistaRequest(
            @NotNull(message = "Fiel é obrigatório.") UUID fielId,
            @NotNull(message = "Comunidade ou Matriz é obrigatória.") UUID unidadeTerritorialId,
            @Size(max = 150) String nomeParaIntencao,
            LocalDate dataAniversarioMatrimonio,
            @Min(1) @Max(28) Integer diaPreferencial,
            @DecimalMin(value = "0.01", message = "Valor de compromisso deve ser positivo.") BigDecimal valorCompromisso,
            MeioDevolucao meioPreferencial,
            LocalDate dataAdesao,
            boolean consentimentoAceito,
            boolean autorizarIntencaoAniversario,
            boolean autorizarParticipacaoSorteio
    ) {
    }

    public record AtualizarDizimistaRequest(
            @NotNull(message = "Comunidade ou Matriz é obrigatória.") UUID unidadeTerritorialId,
            @Size(max = 150) String nomeParaIntencao,
            LocalDate dataAniversarioMatrimonio,
            @Min(1) @Max(28) Integer diaPreferencial,
            @DecimalMin(value = "0.01", message = "Valor de compromisso deve ser positivo.") BigDecimal valorCompromisso,
            MeioDevolucao meioPreferencial,
            boolean autorizarIntencaoAniversario,
            boolean autorizarParticipacaoSorteio
    ) {
    }

    public record AlterarStatusDizimistaRequest(
            @NotNull(message = "Novo status é obrigatório.") StatusDizimista status,
            @Size(max = 300) String motivo
    ) {
    }

    public record RegistrarDevolucaoRequest(
            @NotNull(message = "Dizimista é obrigatório.") UUID dizimistaId,
            @NotBlank(message = "Competência (AAAA-MM) é obrigatória.") String competencia,
            @NotNull(message = "Tipo de devolução é obrigatório.") TipoDevolucao tipoDevolucao,
            @NotNull(message = "Valor é obrigatório.")
            @DecimalMin(value = "0.01", message = "Valor deve ser maior que zero.") BigDecimal valor,
            LocalDate dataDevolucao,
            @NotNull(message = "Meio de pagamento é obrigatório.") MeioDevolucao meioPagamento,
            UUID unidadeTerritorialId,
            @Size(max = 300) String observacaoInterna
    ) {
    }

    public record EstornarDevolucaoRequest(
            @NotBlank(message = "Motivo do estorno é obrigatório.") @Size(max = 300) String motivo
    ) {
    }

    public record ExecutarSorteioRequest(
            @NotBlank(message = "Competência (AAAA-MM) é obrigatória.") String competencia,
            UUID unidadeTerritorialId,
            @NotBlank(message = "Descrição do presente é obrigatória.") @Size(max = 200) String descricaoPresente,
            @NotNull(message = "Critério de elegibilidade é obrigatório.") CriterioElegibilidadeSorteio criterioElegibilidade,
            @Min(0) @Max(60) int excluirGanhadoresMeses
    ) {
    }

    public record ConfirmarEntregaSorteioRequest(
            LocalDate dataEntrega,
            @Size(max = 300) String observacao
    ) {
    }

    public record AtualizarPreferenciasMeuDizimoRequest(
            boolean autorizarIntencaoAniversario,
            boolean autorizarParticipacaoSorteio,
            @Size(max = 150) String nomeParaIntencao
    ) {
    }
}
