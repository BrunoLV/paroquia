package br.com.nsfatima.gestao.catequese.infrastructure.persistence.entity;

import br.com.nsfatima.gestao.support.infrastructure.crypto.EncryptedStringConverter;
import br.com.nsfatima.gestao.support.infrastructure.persistence.entity.BaseAuditableEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Convert;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.LocalDate;
import java.util.UUID;

/** Entidade JPA do diário de bordo da turma em {@code calendario.diario_bordo_catequese}. */
@Entity
@Table(name = "diario_bordo_catequese", schema = "calendario")
public class DiarioBordoCatequeseEntity extends BaseAuditableEntity {

    @Id
    private UUID id;

    @Column(name = "turma_id", nullable = false)
    private UUID turmaId;

    @Column(name = "encontro_turma_id")
    private UUID encontroTurmaId;

    @Column(name = "data_atividade", nullable = false)
    private LocalDate dataAtividade;

    @Column(name = "titulo_atividade", nullable = false, length = 200)
    private String tituloAtividade;

    @Column(name = "resumo_atividades", nullable = false)
    private String resumoAtividades;

    @Column(name = "materiais_utilizados")
    private String materiaisUtilizados;

    @Column(name = "encaminhamentos_proximo_encontro")
    private String encaminhamentosProximoEncontro;

    @Convert(converter = EncryptedStringConverter.class)
    @Column(name = "observacoes_pastorais")
    private String observacoesPastorais;

    @Column(name = "conteudos_trabalhados_json")
    private String conteudosTrabalhadosJson;

    public DiarioBordoCatequeseEntity() {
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

    public UUID getEncontroTurmaId() {
        return encontroTurmaId;
    }

    public void setEncontroTurmaId(UUID encontroTurmaId) {
        this.encontroTurmaId = encontroTurmaId;
    }

    public LocalDate getDataAtividade() {
        return dataAtividade;
    }

    public void setDataAtividade(LocalDate dataAtividade) {
        this.dataAtividade = dataAtividade;
    }

    public String getTituloAtividade() {
        return tituloAtividade;
    }

    public void setTituloAtividade(String tituloAtividade) {
        this.tituloAtividade = tituloAtividade;
    }

    public String getResumoAtividades() {
        return resumoAtividades;
    }

    public void setResumoAtividades(String resumoAtividades) {
        this.resumoAtividades = resumoAtividades;
    }

    public String getMateriaisUtilizados() {
        return materiaisUtilizados;
    }

    public void setMateriaisUtilizados(String materiaisUtilizados) {
        this.materiaisUtilizados = materiaisUtilizados;
    }

    public String getEncaminhamentosProximoEncontro() {
        return encaminhamentosProximoEncontro;
    }

    public void setEncaminhamentosProximoEncontro(String encaminhamentosProximoEncontro) {
        this.encaminhamentosProximoEncontro = encaminhamentosProximoEncontro;
    }

    public String getObservacoesPastorais() {
        return observacoesPastorais;
    }

    public void setObservacoesPastorais(String observacoesPastorais) {
        this.observacoesPastorais = observacoesPastorais;
    }

    public String getConteudosTrabalhadosJson() {
        return conteudosTrabalhadosJson;
    }

    public void setConteudosTrabalhadosJson(String conteudosTrabalhadosJson) {
        this.conteudosTrabalhadosJson = conteudosTrabalhadosJson;
    }
}
