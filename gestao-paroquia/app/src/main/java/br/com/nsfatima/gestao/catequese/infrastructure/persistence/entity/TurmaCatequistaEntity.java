package br.com.nsfatima.gestao.catequese.infrastructure.persistence.entity;

import br.com.nsfatima.gestao.catequese.domain.type.QualificacaoCatequista;
import br.com.nsfatima.gestao.support.infrastructure.persistence.entity.BaseAuditableEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.util.UUID;

/** Entidade JPA de alocação de catequista em turma ({@code calendario.turma_catequistas}). */
@Entity
@Table(name = "turma_catequistas", schema = "calendario")
public class TurmaCatequistaEntity extends BaseAuditableEntity {

    @Id
    private UUID id;

    @Column(name = "turma_id", nullable = false)
    private UUID turmaId;

    @Column(name = "fiel_id", nullable = false)
    private UUID fielId;

    @Enumerated(EnumType.STRING)
    @Column(name = "qualificacao", nullable = false, length = 40)
    private QualificacaoCatequista qualificacao;

    @Column(name = "papel_na_turma", nullable = false, length = 60)
    private String papelNaTurma;

    public TurmaCatequistaEntity() {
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

    public UUID getFielId() {
        return fielId;
    }

    public void setFielId(UUID fielId) {
        this.fielId = fielId;
    }

    public QualificacaoCatequista getQualificacao() {
        return qualificacao;
    }

    public void setQualificacao(QualificacaoCatequista qualificacao) {
        this.qualificacao = qualificacao;
    }

    public String getPapelNaTurma() {
        return papelNaTurma;
    }

    public void setPapelNaTurma(String papelNaTurma) {
        this.papelNaTurma = papelNaTurma;
    }
}
