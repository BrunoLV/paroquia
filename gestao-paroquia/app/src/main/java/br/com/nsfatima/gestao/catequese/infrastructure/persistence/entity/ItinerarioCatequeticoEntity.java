package br.com.nsfatima.gestao.catequese.infrastructure.persistence.entity;

import br.com.nsfatima.gestao.catequese.domain.type.ModalidadeCatequese;
import br.com.nsfatima.gestao.catequese.domain.type.ModeloItinerario;
import br.com.nsfatima.gestao.support.infrastructure.persistence.entity.BaseAuditableEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.util.UUID;

/** Entidade JPA de itinerário catequético em {@code calendario.itinerarios_catequeticos}. */
@Entity
@Table(name = "itinerarios_catequeticos", schema = "calendario")
public class ItinerarioCatequeticoEntity extends BaseAuditableEntity {

    @Id
    private UUID id;

    @Column(name = "codigo", nullable = false, unique = true, length = 64)
    private String codigo;

    @Column(name = "nome", nullable = false, length = 200)
    private String nome;

    @Enumerated(EnumType.STRING)
    @Column(name = "modalidade", nullable = false, length = 40)
    private ModalidadeCatequese modalidade;

    @Enumerated(EnumType.STRING)
    @Column(name = "modelo_itinerario", nullable = false, length = 40)
    private ModeloItinerario modeloItinerario;

    @Column(name = "descricao")
    private String descricao;

    @Column(name = "ativo", nullable = false)
    private boolean ativo;

    public ItinerarioCatequeticoEntity() {
    }

    public UUID getId() {
        return id;
    }

    public void setId(UUID id) {
        this.id = id;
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

    public String getDescricao() {
        return descricao;
    }

    public void setDescricao(String descricao) {
        this.descricao = descricao;
    }

    public boolean isAtivo() {
        return ativo;
    }

    public void setAtivo(boolean ativo) {
        this.ativo = ativo;
    }
}
