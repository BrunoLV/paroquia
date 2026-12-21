package br.com.nsfatima.gestao.governanca.infrastructure.persistence.entity;

import br.com.nsfatima.gestao.governanca.domain.model.RopaOperacao;
import br.com.nsfatima.gestao.support.infrastructure.persistence.entity.BaseAuditableEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.util.UUID;

/** Entidade JPA do Registro das Operações de Tratamento (ROPA — Art. 37 LGPD). */
@Entity
@Table(name = "ropa_operacoes", schema = "calendario")
public class RopaOperacaoEntity extends BaseAuditableEntity {

    @Id
    private UUID id;

    @Column(nullable = false, unique = true, length = 64)
    private String codigo;

    @Column(nullable = false, length = 200)
    private String processo;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String finalidade;

    @Column(name = "base_legal", nullable = false, length = 300)
    private String baseLegal;

    @Column(name = "categoria_dados", nullable = false, columnDefinition = "TEXT")
    private String categoriaDados;

    @Column(name = "categoria_titulares", nullable = false, length = 200)
    private String categoriaTitulares;

    @Column(nullable = false, length = 300)
    private String compartilhamento;

    @Column(name = "prazo_guarda", nullable = false, length = 200)
    private String prazoGuarda;

    @Column(name = "medidas_seguranca", nullable = false, columnDefinition = "TEXT")
    private String medidasSeguranca;

    @Column(nullable = false)
    private boolean ativo = true;

    public RopaOperacao toDomain() {
        return new RopaOperacao(id, codigo, processo, finalidade, baseLegal, categoriaDados,
                categoriaTitulares, compartilhamento, prazoGuarda, medidasSeguranca, ativo);
    }

    public void aplicar(RopaOperacao d) {
        this.id = d.id();
        this.codigo = d.codigo();
        this.processo = d.processo();
        this.finalidade = d.finalidade();
        this.baseLegal = d.baseLegal();
        this.categoriaDados = d.categoriaDados();
        this.categoriaTitulares = d.categoriaTitulares();
        this.compartilhamento = d.compartilhamento();
        this.prazoGuarda = d.prazoGuarda();
        this.medidasSeguranca = d.medidasSeguranca();
        this.ativo = d.ativo();
    }
}
