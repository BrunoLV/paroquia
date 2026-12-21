package br.com.nsfatima.gestao.catequese.infrastructure.persistence.entity;

import br.com.nsfatima.gestao.catequese.domain.type.TipoMaterialDidatico;
import br.com.nsfatima.gestao.support.infrastructure.persistence.entity.BaseAuditableEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.util.UUID;

/** Entidade JPA de material impresso/subsídio em {@code calendario.itinerario_materiais_didaticos}. */
@Entity
@Table(name = "itinerario_materiais_didaticos", schema = "calendario")
public class MaterialDidaticoItinerarioEntity extends BaseAuditableEntity {

    @Id
    private UUID id;

    @Column(name = "itinerario_id", nullable = false)
    private UUID itinerarioId;

    @Column(name = "etapa_id")
    private UUID etapaId;

    @Column(name = "titulo", nullable = false, length = 200)
    private String titulo;

    @Column(name = "editora", length = 160)
    private String editora;

    @Column(name = "autor_organizador", length = 160)
    private String autorOrganizador;

    @Column(name = "edicao_isbn", length = 80)
    private String edicaoIsbn;

    @Enumerated(EnumType.STRING)
    @Column(name = "tipo_material", nullable = false, length = 40)
    private TipoMaterialDidatico tipoMaterial;

    @Column(name = "observacao")
    private String observacao;

    public MaterialDidaticoItinerarioEntity() {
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

    public UUID getEtapaId() {
        return etapaId;
    }

    public void setEtapaId(UUID etapaId) {
        this.etapaId = etapaId;
    }

    public String getTitulo() {
        return titulo;
    }

    public void setTitulo(String titulo) {
        this.titulo = titulo;
    }

    public String getEditora() {
        return editora;
    }

    public void setEditora(String editora) {
        this.editora = editora;
    }

    public String getAutorOrganizador() {
        return autorOrganizador;
    }

    public void setAutorOrganizador(String autorOrganizador) {
        this.autorOrganizador = autorOrganizador;
    }

    public String getEdicaoIsbn() {
        return edicaoIsbn;
    }

    public void setEdicaoIsbn(String edicaoIsbn) {
        this.edicaoIsbn = edicaoIsbn;
    }

    public TipoMaterialDidatico getTipoMaterial() {
        return tipoMaterial;
    }

    public void setTipoMaterial(TipoMaterialDidatico tipoMaterial) {
        this.tipoMaterial = tipoMaterial;
    }

    public String getObservacao() {
        return observacao;
    }

    public void setObservacao(String observacao) {
        this.observacao = observacao;
    }
}
