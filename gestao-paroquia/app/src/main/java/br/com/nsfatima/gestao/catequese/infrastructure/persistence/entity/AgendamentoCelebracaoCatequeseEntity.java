package br.com.nsfatima.gestao.catequese.infrastructure.persistence.entity;

import br.com.nsfatima.gestao.catequese.domain.type.StatusCelebracaoCatequese;
import br.com.nsfatima.gestao.catequese.domain.type.TipoCelebracaoCatequese;
import br.com.nsfatima.gestao.support.infrastructure.persistence.entity.BaseAuditableEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.UUID;

/** Entidade JPA de celebração/rito catecumenal em {@code calendario.agendamentos_celebracao_catequese}. */
@Entity
@Table(name = "agendamentos_celebracao_catequese", schema = "calendario")
public class AgendamentoCelebracaoCatequeseEntity extends BaseAuditableEntity {

    @Id
    private UUID id;

    @Column(name = "turma_id", nullable = false)
    private UUID turmaId;

    @Enumerated(EnumType.STRING)
    @Column(name = "tipo_celebracao", nullable = false, length = 50)
    private TipoCelebracaoCatequese tipoCelebracao;

    @Column(name = "titulo", nullable = false, length = 200)
    private String titulo;

    @Column(name = "data_hora_inicio_utc", nullable = false)
    private Instant dataHoraInicioUtc;

    @Column(name = "data_hora_fim_utc", nullable = false)
    private Instant dataHoraFimUtc;

    @Column(name = "unidade_territorial_id", nullable = false)
    private UUID unidadeTerritorialId;

    @Column(name = "local_id")
    private UUID localId;

    @Column(name = "ativo_ids_json")
    private String ativoIdsJson;

    @Column(name = "ministro_clerigo_id")
    private UUID ministroClerigoId;

    @Column(name = "evento_calendario_id")
    private UUID eventoCalendarioId;

    @Column(name = "observacoes_liturgicas")
    private String observacoesLiturgicas;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 30)
    private StatusCelebracaoCatequese status;

    public AgendamentoCelebracaoCatequeseEntity() {
    }

    public UUID getId() {
        return id;
    }

    public void setId(UUID id) {
        this.id = id;
    }

    public UUID getTurmaId() {
        return turmaId;
    }

    public void setTurmaId(UUID turmaId) {
        this.turmaId = turmaId;
    }

    public TipoCelebracaoCatequese getTipoCelebracao() {
        return tipoCelebracao;
    }

    public void setTipoCelebracao(TipoCelebracaoCatequese tipoCelebracao) {
        this.tipoCelebracao = tipoCelebracao;
    }

    public String getTitulo() {
        return titulo;
    }

    public void setTitulo(String titulo) {
        this.titulo = titulo;
    }

    public Instant getDataHoraInicioUtc() {
        return dataHoraInicioUtc;
    }

    public void setDataHoraInicioUtc(Instant dataHoraInicioUtc) {
        this.dataHoraInicioUtc = dataHoraInicioUtc;
    }

    public Instant getDataHoraFimUtc() {
        return dataHoraFimUtc;
    }

    public void setDataHoraFimUtc(Instant dataHoraFimUtc) {
        this.dataHoraFimUtc = dataHoraFimUtc;
    }

    public UUID getUnidadeTerritorialId() {
        return unidadeTerritorialId;
    }

    public void setUnidadeTerritorialId(UUID unidadeTerritorialId) {
        this.unidadeTerritorialId = unidadeTerritorialId;
    }

    public UUID getLocalId() {
        return localId;
    }

    public void setLocalId(UUID localId) {
        this.localId = localId;
    }

    public String getAtivoIdsJson() {
        return ativoIdsJson;
    }

    public void setAtivoIdsJson(String ativoIdsJson) {
        this.ativoIdsJson = ativoIdsJson;
    }

    public UUID getMinistroClerigoId() {
        return ministroClerigoId;
    }

    public void setMinistroClerigoId(UUID ministroClerigoId) {
        this.ministroClerigoId = ministroClerigoId;
    }

    public UUID getEventoCalendarioId() {
        return eventoCalendarioId;
    }

    public void setEventoCalendarioId(UUID eventoCalendarioId) {
        this.eventoCalendarioId = eventoCalendarioId;
    }

    public String getObservacoesLiturgicas() {
        return observacoesLiturgicas;
    }

    public void setObservacoesLiturgicas(String observacoesLiturgicas) {
        this.observacoesLiturgicas = observacoesLiturgicas;
    }

    public StatusCelebracaoCatequese getStatus() {
        return status;
    }

    public void setStatus(StatusCelebracaoCatequese status) {
        this.status = status;
    }
}
