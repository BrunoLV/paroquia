package br.com.nsfatima.gestao.catequese.infrastructure.persistence.entity;

import br.com.nsfatima.gestao.catequese.domain.type.StatusPresencaEncontro;
import br.com.nsfatima.gestao.support.infrastructure.persistence.entity.BaseAuditableEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.util.UUID;

/** Entidade JPA de presença pastoral em {@code calendario.presencas_encontro}. */
@Entity
@Table(name = "presencas_encontro", schema = "calendario")
public class PresencaEncontroEntity extends BaseAuditableEntity {

    @Id
    private UUID id;

    @Column(name = "diario_bordo_id", nullable = false)
    private UUID diarioBordoId;

    @Column(name = "inscricao_id", nullable = false)
    private UUID inscricaoId;

    @Enumerated(EnumType.STRING)
    @Column(name = "status_presenca", nullable = false, length = 20)
    private StatusPresencaEncontro statusPresenca;

    public PresencaEncontroEntity() {
    }

    public UUID getId() {
        return id;
    }

    public void setId(UUID id) {
        this.id = id;
    }

    public UUID getDiarioBordoId() {
        return diarioBordoId;
    }

    public void setDiarioBordoId(UUID diarioBordoId) {
        this.diarioBordoId = diarioBordoId;
    }

    public UUID getInscricaoId() {
        return inscricaoId;
    }

    public void setInscricaoId(UUID inscricaoId) {
        this.inscricaoId = inscricaoId;
    }

    public StatusPresencaEncontro getStatusPresenca() {
        return statusPresenca;
    }

    public void setStatusPresenca(StatusPresencaEncontro statusPresenca) {
        this.statusPresenca = statusPresenca;
    }
}
