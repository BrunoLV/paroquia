package br.com.nsfatima.gestao.dizimo.domain.model;

import br.com.nsfatima.gestao.dizimo.domain.exception.DizimoDomainException;
import br.com.nsfatima.gestao.dizimo.domain.type.MeioDevolucao;
import br.com.nsfatima.gestao.dizimo.domain.type.StatusDevolucao;
import br.com.nsfatima.gestao.dizimo.domain.type.TipoDevolucao;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.Objects;
import java.util.UUID;

/**
 * Raiz de agregado {@code DevolucaoDizimo}. Lançamentos são imutáveis em valor e nunca sofrem
 * exclusão física (Cân. 1284); correções exigem estorno formal com justificativa e auditoria.
 */
public final class DevolucaoDizimo {

    private static final int TAMANHO_MAX_OBS = 300;

    private final DevolucaoDizimoId id;
    private final DizimistaId dizimistaId;
    private final YearMonth competencia;
    private final TipoDevolucao tipoDevolucao;
    private final BigDecimal valor;
    private final LocalDate dataDevolucao;
    private final MeioDevolucao meioPagamento;
    private final UUID unidadeTerritorialId;
    private final String numeroRecibo;
    private final String observacaoInterna;
    private StatusDevolucao status;
    private String motivoEstorno;
    private Instant estornadoEmUtc;
    private String estornadoPor;

    private DevolucaoDizimo(ReconstituicaoDevolucao estado) {
        this.id = Objects.requireNonNull(estado.id(), "ID da devolução é obrigatório.");
        this.dizimistaId = Objects.requireNonNull(estado.dizimistaId(), "Dizimista é obrigatório.");
        this.competencia = Objects.requireNonNull(estado.competencia(), "Competência é obrigatória.");
        this.tipoDevolucao = Objects.requireNonNull(estado.tipoDevolucao(), "Tipo de devolução é obrigatório.");
        this.valor = validarValor(estado.valor());
        this.dataDevolucao = Objects.requireNonNull(estado.dataDevolucao(), "Data da devolução é obrigatória.");
        this.meioPagamento = Objects.requireNonNull(estado.meioPagamento(), "Meio de pagamento é obrigatório.");
        this.unidadeTerritorialId = Objects.requireNonNull(
                estado.unidadeTerritorialId(), "Comunidade/Matriz de acolhida é obrigatória.");
        this.numeroRecibo = exigirTexto(estado.numeroRecibo(), "Número do recibo é obrigatório.");
        this.observacaoInterna = limparLimite(estado.observacaoInterna());
        this.status = Objects.requireNonNull(estado.status(), "Status da devolução é obrigatório.");
        this.motivoEstorno = estado.motivoEstorno();
        this.estornadoEmUtc = estado.estornadoEmUtc();
        this.estornadoPor = estado.estornadoPor();
    }

    public static DevolucaoDizimo registrar(NovoLancamento comando) {
        return new DevolucaoDizimo(new ReconstituicaoDevolucao(
                DevolucaoDizimoId.novo(),
                comando.dizimistaId(),
                comando.competencia(),
                comando.tipoDevolucao(),
                comando.valor(),
                comando.dataDevolucao(),
                comando.meioPagamento(),
                comando.unidadeTerritorialId(),
                comando.numeroRecibo(),
                comando.observacaoInterna(),
                StatusDevolucao.CONFIRMADA,
                null,
                null,
                null
        ));
    }

    public static DevolucaoDizimo reconstituir(ReconstituicaoDevolucao estado) {
        return new DevolucaoDizimo(estado);
    }

    public void estornar(String motivo, String ator, Instant agora) {
        if (this.status == StatusDevolucao.ESTORNADA) {
            throw new DizimoDomainException("Esta devolução já foi estornada anteriormente.");
        }
        this.status = StatusDevolucao.ESTORNADA;
        this.motivoEstorno = limparLimite(exigirTexto(motivo, "Motivo do estorno é obrigatório."));
        this.estornadoPor = exigirTexto(ator, "Ator do estorno é obrigatório.");
        this.estornadoEmUtc = Objects.requireNonNull(agora, "Data/hora do estorno é obrigatória.");
    }

    private static BigDecimal validarValor(BigDecimal valor) {
        if (valor == null || valor.compareTo(BigDecimal.ZERO) <= 0) {
            throw new DizimoDomainException("O valor da devolução deve ser maior que zero.");
        }
        return valor.setScale(2, RoundingMode.HALF_UP);
    }

    private static String exigirTexto(String valor, String mensagem) {
        if (valor == null || valor.isBlank()) {
            throw new DizimoDomainException(mensagem);
        }
        return valor.trim();
    }

    private static String limparLimite(String valor) {
        if (valor == null || valor.isBlank()) {
            return null;
        }
        String limpo = valor.trim();
        return limpo.length() > TAMANHO_MAX_OBS ? limpo.substring(0, TAMANHO_MAX_OBS) : limpo;
    }

    public DevolucaoDizimoId getId() {
        return id;
    }

    public DizimistaId getDizimistaId() {
        return dizimistaId;
    }

    public YearMonth getCompetencia() {
        return competencia;
    }

    public TipoDevolucao getTipoDevolucao() {
        return tipoDevolucao;
    }

    public BigDecimal getValor() {
        return valor;
    }

    public LocalDate getDataDevolucao() {
        return dataDevolucao;
    }

    public MeioDevolucao getMeioPagamento() {
        return meioPagamento;
    }

    public UUID getUnidadeTerritorialId() {
        return unidadeTerritorialId;
    }

    public String getNumeroRecibo() {
        return numeroRecibo;
    }

    public String getObservacaoInterna() {
        return observacaoInterna;
    }

    public StatusDevolucao getStatus() {
        return status;
    }

    public String getMotivoEstorno() {
        return motivoEstorno;
    }

    public Instant getEstornadoEmUtc() {
        return estornadoEmUtc;
    }

    public String getEstornadoPor() {
        return estornadoPor;
    }

    public record NovoLancamento(
            DizimistaId dizimistaId,
            YearMonth competencia,
            TipoDevolucao tipoDevolucao,
            BigDecimal valor,
            LocalDate dataDevolucao,
            MeioDevolucao meioPagamento,
            UUID unidadeTerritorialId,
            String numeroRecibo,
            String observacaoInterna
    ) {
    }

    public record ReconstituicaoDevolucao(
            DevolucaoDizimoId id,
            DizimistaId dizimistaId,
            YearMonth competencia,
            TipoDevolucao tipoDevolucao,
            BigDecimal valor,
            LocalDate dataDevolucao,
            MeioDevolucao meioPagamento,
            UUID unidadeTerritorialId,
            String numeroRecibo,
            String observacaoInterna,
            StatusDevolucao status,
            String motivoEstorno,
            Instant estornadoEmUtc,
            String estornadoPor
    ) {
    }
}
