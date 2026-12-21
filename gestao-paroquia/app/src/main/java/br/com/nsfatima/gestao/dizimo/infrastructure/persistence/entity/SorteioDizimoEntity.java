package br.com.nsfatima.gestao.dizimo.infrastructure.persistence.entity;

import br.com.nsfatima.gestao.dizimo.domain.model.DizimistaId;
import br.com.nsfatima.gestao.dizimo.domain.model.SorteioDizimo;
import br.com.nsfatima.gestao.dizimo.domain.model.SorteioDizimoId;
import br.com.nsfatima.gestao.dizimo.domain.type.CriterioElegibilidadeSorteio;
import br.com.nsfatima.gestao.dizimo.domain.type.StatusEntregaSorteio;
import br.com.nsfatima.gestao.support.infrastructure.crypto.EncryptedStringConverter;
import br.com.nsfatima.gestao.support.infrastructure.persistence.entity.BaseAuditableEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Convert;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.UUID;

/** Entidade JPA de {@link SorteioDizimo} em {@code calendario.sorteios_dizimo}. */
@Entity
@Table(name = "sorteios_dizimo", schema = "calendario")
public class SorteioDizimoEntity extends BaseAuditableEntity {

    @Id
    private UUID id;

    @Column(name = "competencia", nullable = false, length = 7)
    private String competencia;

    @Column(name = "unidade_territorial_id")
    private UUID unidadeTerritorialId;

    @Column(name = "descricao_presente", nullable = false, length = 200)
    private String descricaoPresente;

    @Enumerated(EnumType.STRING)
    @Column(name = "criterio_elegibilidade", nullable = false, length = 40)
    private CriterioElegibilidadeSorteio criterioElegibilidade;

    @Column(name = "excluir_ganhadores_meses", nullable = false)
    private int excluirGanhadoresMeses;

    @Column(name = "total_elegiveis", nullable = false)
    private int totalElegiveis;

    @Column(name = "dizimista_ganhador_id", nullable = false)
    private UUID dizimistaGanhadorId;

    @Convert(converter = EncryptedStringConverter.class)
    @Column(name = "nome_ganhador_exibicao", nullable = false, length = 512)
    private String nomeGanhadorExibicao;

    @Enumerated(EnumType.STRING)
    @Column(name = "status_entrega", nullable = false, length = 30)
    private StatusEntregaSorteio statusEntrega;

    @Column(name = "data_entrega")
    private LocalDate dataEntrega;

    @Column(name = "entregue_por", length = 128)
    private String entreguePor;

    @Column(name = "observacao_entrega", length = 300)
    private String observacaoEntrega;

    @Column(name = "realizado_em_utc", nullable = false)
    private Instant realizadoEmUtc;

    @Column(name = "realizado_por", nullable = false, length = 128)
    private String realizadoPor;

    protected SorteioDizimoEntity() {
    }

    public static SorteioDizimoEntity deDominio(SorteioDizimo sorteio) {
        SorteioDizimoEntity entity = new SorteioDizimoEntity();
        entity.id = sorteio.getId().value();
        entity.competencia = sorteio.getCompetencia().toString();
        entity.unidadeTerritorialId = sorteio.getUnidadeTerritorialId();
        entity.descricaoPresente = sorteio.getDescricaoPresente();
        entity.criterioElegibilidade = sorteio.getCriterioElegibilidade();
        entity.excluirGanhadoresMeses = sorteio.getExcluirGanhadoresMeses();
        entity.totalElegiveis = sorteio.getTotalElegiveis();
        entity.dizimistaGanhadorId = sorteio.getDizimistaGanhadorId().value();
        entity.nomeGanhadorExibicao = sorteio.getNomeGanhadorExibicao();
        entity.statusEntrega = sorteio.getStatusEntrega();
        entity.dataEntrega = sorteio.getDataEntrega();
        entity.entreguePor = sorteio.getEntreguePor();
        entity.observacaoEntrega = sorteio.getObservacaoEntrega();
        entity.realizadoEmUtc = sorteio.getRealizadoEmUtc();
        entity.realizadoPor = sorteio.getRealizadoPor();
        return entity;
    }

    public SorteioDizimo paraDominio() {
        return SorteioDizimo.reconstituir(new SorteioDizimo.ReconstituicaoSorteio(
                new SorteioDizimoId(id),
                YearMonth.parse(competencia),
                unidadeTerritorialId,
                descricaoPresente,
                criterioElegibilidade,
                excluirGanhadoresMeses,
                totalElegiveis,
                new DizimistaId(dizimistaGanhadorId),
                nomeGanhadorExibicao,
                statusEntrega,
                dataEntrega,
                entreguePor,
                observacaoEntrega,
                realizadoEmUtc,
                realizadoPor
        ));
    }
}
