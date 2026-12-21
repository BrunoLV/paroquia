package br.com.nsfatima.gestao.catequese.infrastructure.persistence.entity;

import br.com.nsfatima.gestao.catequese.domain.type.TarefaCatequese;
import br.com.nsfatima.gestao.catequese.domain.type.TempoCatecumenal;
import br.com.nsfatima.gestao.support.infrastructure.persistence.entity.BaseAuditableEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.util.UUID;

/** Entidade JPA de conteúdo temático planejado em {@code calendario.encontros_conteudo}. */
@Entity
@Table(name = "encontros_conteudo", schema = "calendario")
public class EncontroConteudoEntity extends BaseAuditableEntity {

    @Id
    private UUID id;

    @Column(name = "etapa_id", nullable = false)
    private UUID etapaId;

    @Column(name = "ordem", nullable = false)
    private int ordem;

    @Column(name = "tema", nullable = false, length = 200)
    private String tema;

    @Enumerated(EnumType.STRING)
    @Column(name = "tempo_catecumenal", length = 40)
    private TempoCatecumenal tempoCatecumenal;

    @Enumerated(EnumType.STRING)
    @Column(name = "tarefa_catequese", length = 40)
    private TarefaCatequese tarefaCatequese;

    @Column(name = "referencia_biblica", length = 250)
    private String referenciaBiblica;

    @Column(name = "objetivo_pastoral")
    private String objetivoPastoral;

    @Column(name = "atividade_familia")
    private String atividadeFamilia;

    @Column(name = "rito_sugerido", length = 60)
    private String ritoSugerido;

    public EncontroConteudoEntity() {
    }

    public UUID getId() {
        return id;
    }

    public void setId(UUID id) {
        this.id = id;
    }

    public UUID getEtapaId() {
        return etapaId;
    }

    public void setEtapaId(UUID etapaId) {
        this.etapaId = etapaId;
    }

    public int getOrdem() {
        return ordem;
    }

    public void setOrdem(int ordem) {
        this.ordem = ordem;
    }

    public String getTema() {
        return tema;
    }

    public void setTema(String tema) {
        this.tema = tema;
    }

    public TempoCatecumenal getTempoCatecumenal() {
        return tempoCatecumenal;
    }

    public void setTempoCatecumenal(TempoCatecumenal tempoCatecumenal) {
        this.tempoCatecumenal = tempoCatecumenal;
    }

    public TarefaCatequese getTarefaCatequese() {
        return tarefaCatequese;
    }

    public void setTarefaCatequese(TarefaCatequese tarefaCatequese) {
        this.tarefaCatequese = tarefaCatequese;
    }

    public String getReferenciaBiblica() {
        return referenciaBiblica;
    }

    public void setReferenciaBiblica(String referenciaBiblica) {
        this.referenciaBiblica = referenciaBiblica;
    }

    public String getObjetivoPastoral() {
        return objetivoPastoral;
    }

    public void setObjetivoPastoral(String objetivoPastoral) {
        this.objetivoPastoral = objetivoPastoral;
    }

    public String getAtividadeFamilia() {
        return atividadeFamilia;
    }

    public void setAtividadeFamilia(String atividadeFamilia) {
        this.atividadeFamilia = atividadeFamilia;
    }

    public String getRitoSugerido() {
        return ritoSugerido;
    }

    public void setRitoSugerido(String ritoSugerido) {
        this.ritoSugerido = ritoSugerido;
    }
}
