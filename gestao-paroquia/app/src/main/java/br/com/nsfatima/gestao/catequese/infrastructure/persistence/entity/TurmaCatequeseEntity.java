package br.com.nsfatima.gestao.catequese.infrastructure.persistence.entity;

import br.com.nsfatima.gestao.catequese.domain.type.ModalidadeCatequese;
import br.com.nsfatima.gestao.catequese.domain.type.ModeloItinerario;
import br.com.nsfatima.gestao.catequese.domain.type.StatusTurmaCatequese;
import br.com.nsfatima.gestao.support.infrastructure.persistence.entity.BaseAuditableEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.UUID;

/** Entidade JPA de turma de catequese em {@code calendario.turmas_catequese}. */
@Entity
@Table(name = "turmas_catequese", schema = "calendario")
public class TurmaCatequeseEntity extends BaseAuditableEntity {

    @Id
    private UUID id;

    @Column(name = "plano_catequese_id", nullable = false)
    private UUID planoCatequeseId;

    @Column(name = "itinerario_id")
    private UUID itinerarioId;

    @Column(name = "etapa_itinerario_id")
    private UUID etapaItinerarioId;

    @Column(name = "unidade_territorial_id", nullable = false)
    private UUID unidadeTerritorialId;

    @Column(name = "organizacao_id", nullable = false)
    private UUID organizacaoId;

    @Column(name = "local_id")
    private UUID localId;

    @Column(name = "codigo", nullable = false, unique = true, length = 40)
    private String codigo;

    @Column(name = "nome", nullable = false, length = 160)
    private String nome;

    @Enumerated(EnumType.STRING)
    @Column(name = "modalidade", nullable = false, length = 40)
    private ModalidadeCatequese modalidade;

    @Enumerated(EnumType.STRING)
    @Column(name = "modelo_itinerario", nullable = false, length = 40)
    private ModeloItinerario modeloItinerario;

    @Column(name = "dia_semana", length = 20)
    private String diaSemana;

    @Column(name = "horario_inicio")
    private LocalTime horarioInicio;

    @Column(name = "horario_fim")
    private LocalTime horarioFim;

    @Column(name = "data_inicio", nullable = false)
    private LocalDate dataInicio;

    @Column(name = "data_fim_prevista")
    private LocalDate dataFimPrevista;

    @Column(name = "capacidade_vagas", nullable = false)
    private int capacidadeVagas;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 30)
    private StatusTurmaCatequese status;

    public TurmaCatequeseEntity() {
    }

    public UUID getId() {
        return id;
    }

    public void setId(UUID id) {
        this.id = id;
    }

    public UUID getPlanoCatequeseId() {
        return planoCatequeseId;
    }

    public void setPlanoCatequeseId(UUID planoCatequeseId) {
        this.planoCatequeseId = planoCatequeseId;
    }

    public UUID getItinerarioId() {
        return itinerarioId;
    }

    public void setItinerarioId(UUID itinerarioId) {
        this.itinerarioId = itinerarioId;
    }

    public UUID getEtapaItinerarioId() {
        return etapaItinerarioId;
    }

    public void setEtapaItinerarioId(UUID etapaItinerarioId) {
        this.etapaItinerarioId = etapaItinerarioId;
    }

    public UUID getUnidadeTerritorialId() {
        return unidadeTerritorialId;
    }

    public void setUnidadeTerritorialId(UUID unidadeTerritorialId) {
        this.unidadeTerritorialId = unidadeTerritorialId;
    }

    public UUID getOrganizacaoId() {
        return organizacaoId;
    }

    public void setOrganizacaoId(UUID organizacaoId) {
        this.organizacaoId = organizacaoId;
    }

    public UUID getLocalId() {
        return localId;
    }

    public void setLocalId(UUID localId) {
        this.localId = localId;
    }

    public String getCodigo() {
        return codigo;
    }

    public void setCodigo(String codigo) {
        this.codigo = codigo;
    }

    public String getNome() {
        return nome;
    }

    public void setNome(String nome) {
        this.nome = nome;
    }

    public ModalidadeCatequese getModalidade() {
        return modalidade;
    }

    public void setModalidade(ModalidadeCatequese modalidade) {
        this.modalidade = modalidade;
    }

    public ModeloItinerario getModeloItinerario() {
        return modeloItinerario;
    }

    public void setModeloItinerario(ModeloItinerario modeloItinerario) {
        this.modeloItinerario = modeloItinerario;
    }

    public String getDiaSemana() {
        return diaSemana;
    }

    public void setDiaSemana(String diaSemana) {
        this.diaSemana = diaSemana;
    }

    public LocalTime getHorarioInicio() {
        return horarioInicio;
    }

    public void setHorarioInicio(LocalTime horarioInicio) {
        this.horarioInicio = horarioInicio;
    }

    public LocalTime getHorarioFim() {
        return horarioFim;
    }

    public void setHorarioFim(LocalTime horarioFim) {
        this.horarioFim = horarioFim;
    }

    public LocalDate getDataInicio() {
        return dataInicio;
    }

    public void setDataInicio(LocalDate dataInicio) {
        this.dataInicio = dataInicio;
    }

    public LocalDate getDataFimPrevista() {
        return dataFimPrevista;
    }

    public void setDataFimPrevista(LocalDate dataFimPrevista) {
        this.dataFimPrevista = dataFimPrevista;
    }

    public int getCapacidadeVagas() {
        return capacidadeVagas;
    }

    public void setCapacidadeVagas(int capacidadeVagas) {
        this.capacidadeVagas = capacidadeVagas;
    }

    public StatusTurmaCatequese getStatus() {
        return status;
    }

    public void setStatus(StatusTurmaCatequese status) {
        this.status = status;
    }
}
