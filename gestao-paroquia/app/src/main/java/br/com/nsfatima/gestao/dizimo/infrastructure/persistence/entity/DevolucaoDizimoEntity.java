package br.com.nsfatima.gestao.dizimo.infrastructure.persistence.entity;

import br.com.nsfatima.gestao.dizimo.domain.model.DevolucaoDizimo;
import br.com.nsfatima.gestao.dizimo.domain.model.DevolucaoDizimoId;
import br.com.nsfatima.gestao.dizimo.domain.model.DizimistaId;
import br.com.nsfatima.gestao.dizimo.domain.type.MeioDevolucao;
import br.com.nsfatima.gestao.dizimo.domain.type.StatusDevolucao;
import br.com.nsfatima.gestao.dizimo.domain.type.TipoDevolucao;
import br.com.nsfatima.gestao.support.infrastructure.persistence.entity.BaseAuditableEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.UUID;

/** Entidade JPA de {@link DevolucaoDizimo} em {@code calendario.devolucoes_dizimo}. */
@Entity
@Table(name = "devolucoes_dizimo", schema = "calendario")
public class DevolucaoDizimoEntity extends BaseAuditableEntity {

    @Id
    private UUID id;

    @Column(name = "dizimista_id", nullable = false)
    private UUID dizimistaId;

    @Column(name = "competencia", nullable = false, length = 7)
    private String competencia;

    @Enumerated(EnumType.STRING)
    @Column(name = "tipo_devolucao", nullable = false, length = 20)
    private TipoDevolucao tipoDevolucao;

    @Column(name = "valor", nullable = false, precision = 19, scale = 2)
    private BigDecimal valor;

    @Column(name = "data_devolucao", nullable = false)
    private LocalDate dataDevolucao;

    @Enumerated(EnumType.STRING)
    @Column(name = "meio_pagamento", nullable = false, length = 30)
    private MeioDevolucao meioPagamento;

    @Column(name = "unidade_territorial_id", nullable = false)
    private UUID unidadeTerritorialId;

    @Column(name = "numero_recibo", nullable = false, unique = true, length = 30)
    private String numeroRecibo;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 20)
    private StatusDevolucao status;

    @Column(name = "observacao_interna", length = 300)
    private String observacaoInterna;

    @Column(name = "motivo_estorno", length = 300)
    private String motivoEstorno;

    @Column(name = "estornado_em_utc")
    private Instant estornadoEmUtc;

    @Column(name = "estornado_por", length = 128)
    private String estornadoPor;

    protected DevolucaoDizimoEntity() {
    }

    public static DevolucaoDizimoEntity deDominio(DevolucaoDizimo devolucao) {
        DevolucaoDizimoEntity entity = new DevolucaoDizimoEntity();
        entity.id = devolucao.getId().value();
        entity.dizimistaId = devolucao.getDizimistaId().value();
        entity.competencia = devolucao.getCompetencia().toString();
        entity.tipoDevolucao = devolucao.getTipoDevolucao();
        entity.valor = devolucao.getValor();
        entity.dataDevolucao = devolucao.getDataDevolucao();
        entity.meioPagamento = devolucao.getMeioPagamento();
        entity.unidadeTerritorialId = devolucao.getUnidadeTerritorialId();
        entity.numeroRecibo = devolucao.getNumeroRecibo();
        entity.status = devolucao.getStatus();
        entity.observacaoInterna = devolucao.getObservacaoInterna();
        entity.motivoEstorno = devolucao.getMotivoEstorno();
        entity.estornadoEmUtc = devolucao.getEstornadoEmUtc();
        entity.estornadoPor = devolucao.getEstornadoPor();
        return entity;
    }

    public DevolucaoDizimo paraDominio() {
        return DevolucaoDizimo.reconstituir(new DevolucaoDizimo.ReconstituicaoDevolucao(
                new DevolucaoDizimoId(id),
                new DizimistaId(dizimistaId),
                YearMonth.parse(competencia),
                tipoDevolucao,
                valor,
                dataDevolucao,
                meioPagamento,
                unidadeTerritorialId,
                numeroRecibo,
                observacaoInterna,
                status,
                motivoEstorno,
                estornadoEmUtc,
                estornadoPor
        ));
    }
}
