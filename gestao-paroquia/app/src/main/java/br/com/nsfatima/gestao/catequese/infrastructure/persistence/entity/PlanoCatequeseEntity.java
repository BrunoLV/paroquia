package br.com.nsfatima.gestao.catequese.infrastructure.persistence.entity;

import br.com.nsfatima.gestao.catequese.domain.model.PlanoCatequese;
import br.com.nsfatima.gestao.catequese.domain.type.StatusPlanoCatequese;
import br.com.nsfatima.gestao.support.infrastructure.persistence.entity.BaseAuditableEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.UUID;

/** Entidade JPA de {@link PlanoCatequese} em {@code calendario.planos_catequese}. */
@Entity
@Table(name = "planos_catequese", schema = "calendario")
public class PlanoCatequeseEntity extends BaseAuditableEntity {

    @Id
    private UUID id;

    @Column(name = "ano_referencia", nullable = false)
    private int anoReferencia;

    @Column(name = "unidade_territorial_id")
    private UUID unidadeTerritorialId;

    @Column(name = "titulo", nullable = false, length = 200)
    private String titulo;

    @Column(name = "diretriz_diocesana")
    private String diretrizDiocesana;

    @Column(name = "objetivos_pastorais")
    private String objetivosPastorais;

    @Column(name = "plano_formacao_catequistas")
    private String planoFormacaoCatequistas;

    @Column(name = "plano_encontros_familias")
    private String planoEncontrosFamilias;

    @Column(name = "idade_minima_infantil", nullable = false)
    private int idadeMinimaInfantil;

    @Column(name = "idade_minima_crisma", nullable = false)
    private int idadeMinimaCrisma;

    @Column(name = "idade_minima_adultos", nullable = false)
    private int idadeMinimaAdultos;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 30)
    private StatusPlanoCatequese status;

    @Column(name = "homologado_por", length = 128)
    private String homologadoPor;

    @Column(name = "homologado_em_utc")
    private Instant homologadoEmUtc;

    protected PlanoCatequeseEntity() {
    }

    public static PlanoCatequeseEntity deDominio(PlanoCatequese p) {
        PlanoCatequeseEntity e = new PlanoCatequeseEntity();
        e.id = p.id();
        e.anoReferencia = p.anoReferencia();
        e.unidadeTerritorialId = p.unidadeTerritorialId();
        e.titulo = p.titulo();
        e.diretrizDiocesana = p.diretrizDiocesana();
        e.objetivosPastorais = p.objetivosPastorais();
        e.planoFormacaoCatequistas = p.planoFormacaoCatequistas();
        e.planoEncontrosFamilias = p.planoEncontrosFamilias();
        e.idadeMinimaInfantil = p.idadeMinimaInfantil();
        e.idadeMinimaCrisma = p.idadeMinimaCrisma();
        e.idadeMinimaAdultos = p.idadeMinimaAdultos();
        e.status = p.status();
        e.homologadoPor = p.homologadoPor();
        e.homologadoEmUtc = p.homologadoEmUtc();
        return e;
    }

    public PlanoCatequese paraDominio() {
        return new PlanoCatequese(
                id, anoReferencia, unidadeTerritorialId, titulo, diretrizDiocesana, objetivosPastorais,
                planoFormacaoCatequistas, planoEncontrosFamilias, idadeMinimaInfantil, idadeMinimaCrisma,
                idadeMinimaAdultos, status, homologadoPor, homologadoEmUtc);
    }

    public UUID getId() {
        return id;
    }
}
