package br.com.nsfatima.gestao.dizimo.domain.model;

import br.com.nsfatima.gestao.dizimo.domain.exception.DizimoDomainException;
import br.com.nsfatima.gestao.dizimo.domain.type.CriterioElegibilidadeSorteio;
import br.com.nsfatima.gestao.dizimo.domain.type.StatusEntregaSorteio;
import java.time.Instant;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.Objects;
import java.util.UUID;

/**
 * Raiz de agregado {@code SorteioDizimo}. Registra a lembrança comunitária mensal sorteada
 * de forma auditável entre dizimistas opt-in (LGPD Art. 11, I e CNBB Doc. 106).
 */
public final class SorteioDizimo {

    private static final int TAMANHO_MAX_PRESENTE = 200;
    private static final int TAMANHO_MAX_OBS = 300;

    private final SorteioDizimoId id;
    private final YearMonth competencia;
    private final UUID unidadeTerritorialId;
    private final String descricaoPresente;
    private final CriterioElegibilidadeSorteio criterioElegibilidade;
    private final int excluirGanhadoresMeses;
    private final int totalElegiveis;
    private final DizimistaId dizimistaGanhadorId;
    private String nomeGanhadorExibicao;
    private StatusEntregaSorteio statusEntrega;
    private LocalDate dataEntrega;
    private String entreguePor;
    private String observacaoEntrega;
    private final Instant realizadoEmUtc;
    private final String realizadoPor;

    private SorteioDizimo(ReconstituicaoSorteio estado) {
        this.id = Objects.requireNonNull(estado.id(), "ID do sorteio é obrigatório.");
        this.competencia = Objects.requireNonNull(estado.competencia(), "Competência é obrigatória.");
        this.unidadeTerritorialId = estado.unidadeTerritorialId();
        this.descricaoPresente = limitar(exigir(estado.descricaoPresente(), "Descrição do presente é obrigatória."),
                TAMANHO_MAX_PRESENTE);
        this.criterioElegibilidade = Objects.requireNonNull(
                estado.criterioElegibilidade(), "Critério de elegibilidade é obrigatório.");
        if (estado.excluirGanhadoresMeses() < 0) {
            throw new DizimoDomainException("A janela de rodízio de ganhadores não pode ser negativa.");
        }
        if (estado.totalElegiveis() < 1) {
            throw new DizimoDomainException("Não há dizimistas elegíveis para realizar o sorteio.");
        }
        this.excluirGanhadoresMeses = estado.excluirGanhadoresMeses();
        this.totalElegiveis = estado.totalElegiveis();
        this.dizimistaGanhadorId = Objects.requireNonNull(
                estado.dizimistaGanhadorId(), "Dizimista ganhador é obrigatório.");
        this.nomeGanhadorExibicao = exigir(estado.nomeGanhadorExibicao(), "Nome de exibição é obrigatório.");
        this.statusEntrega = Objects.requireNonNull(estado.statusEntrega(), "Status de entrega é obrigatório.");
        this.dataEntrega = estado.dataEntrega();
        this.entreguePor = estado.entreguePor();
        this.observacaoEntrega = estado.observacaoEntrega();
        this.realizadoEmUtc = Objects.requireNonNull(estado.realizadoEmUtc(), "Instante do sorteio é obrigatório.");
        this.realizadoPor = exigir(estado.realizadoPor(), "Responsável pelo sorteio é obrigatório.");
    }

    public static SorteioDizimo registrar(NovoSorteio comando) {
        return new SorteioDizimo(new ReconstituicaoSorteio(
                SorteioDizimoId.novo(),
                comando.competencia(),
                comando.unidadeTerritorialId(),
                comando.descricaoPresente(),
                comando.criterioElegibilidade(),
                comando.excluirGanhadoresMeses(),
                comando.totalElegiveis(),
                comando.dizimistaGanhadorId(),
                comando.nomeGanhadorExibicao(),
                StatusEntregaSorteio.PENDENTE_ENTREGA,
                null,
                null,
                null,
                comando.realizadoEmUtc(),
                comando.realizadoPor()
        ));
    }

    public static SorteioDizimo reconstituir(ReconstituicaoSorteio estado) {
        return new SorteioDizimo(estado);
    }

    public void confirmarEntrega(LocalDate data, String ator, String observacao) {
        if (this.statusEntrega == StatusEntregaSorteio.ENTREGUE) {
            throw new DizimoDomainException("A entrega desta lembrança já foi confirmada.");
        }
        this.statusEntrega = StatusEntregaSorteio.ENTREGUE;
        this.dataEntrega = Objects.requireNonNull(data, "Data de entrega é obrigatória.");
        this.entreguePor = exigir(ator, "Responsável pela entrega é obrigatório.");
        this.observacaoEntrega = observacao == null || observacao.isBlank()
                ? null
                : limitar(observacao.trim(), TAMANHO_MAX_OBS);
    }

    public void anonimizarGanhadorPorLgpd() {
        this.nomeGanhadorExibicao = "Dizimista anonimizado";
    }

    private static String exigir(String valor, String mensagem) {
        if (valor == null || valor.isBlank()) {
            throw new DizimoDomainException(mensagem);
        }
        return valor.trim();
    }

    private static String limitar(String valor, int max) {
        return valor.length() > max ? valor.substring(0, max) : valor;
    }

    public SorteioDizimoId getId() {
        return id;
    }

    public YearMonth getCompetencia() {
        return competencia;
    }

    public UUID getUnidadeTerritorialId() {
        return unidadeTerritorialId;
    }

    public String getDescricaoPresente() {
        return descricaoPresente;
    }

    public CriterioElegibilidadeSorteio getCriterioElegibilidade() {
        return criterioElegibilidade;
    }

    public int getExcluirGanhadoresMeses() {
        return excluirGanhadoresMeses;
    }

    public int getTotalElegiveis() {
        return totalElegiveis;
    }

    public DizimistaId getDizimistaGanhadorId() {
        return dizimistaGanhadorId;
    }

    public String getNomeGanhadorExibicao() {
        return nomeGanhadorExibicao;
    }

    public StatusEntregaSorteio getStatusEntrega() {
        return statusEntrega;
    }

    public LocalDate getDataEntrega() {
        return dataEntrega;
    }

    public String getEntreguePor() {
        return entreguePor;
    }

    public String getObservacaoEntrega() {
        return observacaoEntrega;
    }

    public Instant getRealizadoEmUtc() {
        return realizadoEmUtc;
    }

    public String getRealizadoPor() {
        return realizadoPor;
    }

    public record NovoSorteio(
            YearMonth competencia,
            UUID unidadeTerritorialId,
            String descricaoPresente,
            CriterioElegibilidadeSorteio criterioElegibilidade,
            int excluirGanhadoresMeses,
            int totalElegiveis,
            DizimistaId dizimistaGanhadorId,
            String nomeGanhadorExibicao,
            Instant realizadoEmUtc,
            String realizadoPor
    ) {
    }

    public record ReconstituicaoSorteio(
            SorteioDizimoId id,
            YearMonth competencia,
            UUID unidadeTerritorialId,
            String descricaoPresente,
            CriterioElegibilidadeSorteio criterioElegibilidade,
            int excluirGanhadoresMeses,
            int totalElegiveis,
            DizimistaId dizimistaGanhadorId,
            String nomeGanhadorExibicao,
            StatusEntregaSorteio statusEntrega,
            LocalDate dataEntrega,
            String entreguePor,
            String observacaoEntrega,
            Instant realizadoEmUtc,
            String realizadoPor
    ) {
    }
}
