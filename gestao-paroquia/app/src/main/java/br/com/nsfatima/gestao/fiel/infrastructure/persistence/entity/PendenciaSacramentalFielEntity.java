package br.com.nsfatima.gestao.fiel.infrastructure.persistence.entity;

import br.com.nsfatima.gestao.support.infrastructure.persistence.entity.BaseAuditableEntity;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.UUID;

/** Pendência de informação sacramental do fiel declarada em inscrição de catequese. */
@Entity
@Table(name = "pendencias_sacramentais_fiel", schema = "calendario")
public class PendenciaSacramentalFielEntity extends BaseAuditableEntity {

    @Id
    private UUID id;

    private UUID fielId;
    private String sacramento;
    private UUID inscricaoOrigemId;
    private String status;
    private String resolucao;
    private String resolvidaPor;
    private Instant resolvidaEmUtc;

    public UUID getId() {
        return id;
    }

    public void setId(UUID v) {
        id = v;
    }

    public UUID getFielId() {
        return fielId;
    }

    public void setFielId(UUID v) {
        fielId = v;
    }

    public String getSacramento() {
        return sacramento;
    }

    public void setSacramento(String v) {
        sacramento = v;
    }

    public UUID getInscricaoOrigemId() {
        return inscricaoOrigemId;
    }

    public void setInscricaoOrigemId(UUID v) {
        inscricaoOrigemId = v;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String v) {
        status = v;
    }

    public String getResolucao() {
        return resolucao;
    }

    public void setResolucao(String v) {
        resolucao = v;
    }

    public String getResolvidaPor() {
        return resolvidaPor;
    }

    public void setResolvidaPor(String v) {
        resolvidaPor = v;
    }

    public Instant getResolvidaEmUtc() {
        return resolvidaEmUtc;
    }

    public void setResolvidaEmUtc(Instant v) {
        resolvidaEmUtc = v;
    }
}
