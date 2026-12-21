package br.com.nsfatima.gestao.catequese.infrastructure.persistence.entity;

import br.com.nsfatima.gestao.catequese.domain.type.TempoCatecumenal;
import br.com.nsfatima.gestao.support.infrastructure.persistence.entity.BaseAuditableEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.util.UUID;

/** Entidade JPA de etapa de itinerário em {@code calendario.etapas_itinerario}. */
@Entity
@Table(name = "etapas_itinerario", schema = "calendario")
public class EtapaItinerarioEntity extends BaseAuditableEntity {

    @Id
    private UUID id;

    @Column(name = "itinerario_id", nullable = false)
    private UUID itinerarioId;

    @Column(name = "ordem", nullable = false)
    private int ordem;

    @Column(name = "nome", nullable = false, length = 160)
    private String nome;

    @Enumerated(EnumType.STRING)
    @Column(name = "tempo_catecumenal", length = 40)
    private TempoCatecumenal tempoCatecumenal;

    @Column(name = "sacramentos_alvo", length = 200)
    private String sacramentosAlvo;

    @Column(name = "descricao")
    private String descricao;

    public EtapaItinerarioEntity() {
    }

    public UUID getId() {
        return id;
    }

    public void setId(UUID id) {
        this.id = id;
    }

    public UUID getItinerarioId() {
        return itinerarioId;
    }

    public void setItinerarioId(UUID itinerarioId) {
        this.itinerarioId = itinerarioId;
    }

    public int getOrdem() {
        return ordem;
    }

    public void setOrdem(int ordem) {
        this.ordem = ordem;
    }

    public String getNome() {
        return nome;
    }

    public void setNome(String nome) {
        this.nome = nome;
    }

    public TempoCatecumenal getTempoCatecumenal() {
        return tempoCatecumenal;
    }

    public void setTempoCatecumenal(TempoCatecumenal tempoCatecumenal) {
        this.tempoCatecumenal = tempoCatecumenal;
    }

    public String getSacramentosAlvo() {
        return sacramentosAlvo;
    }

    public void setSacramentosAlvo(String sacramentosAlvo) {
        this.sacramentosAlvo = sacramentosAlvo;
    }

    public String getDescricao() {
        return descricao;
    }

    public void setDescricao(String descricao) {
        this.descricao = descricao;
    }
}
