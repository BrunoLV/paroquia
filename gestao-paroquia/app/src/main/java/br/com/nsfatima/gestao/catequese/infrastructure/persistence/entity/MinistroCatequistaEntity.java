package br.com.nsfatima.gestao.catequese.infrastructure.persistence.entity;

import br.com.nsfatima.gestao.catequese.domain.model.MinistroCatequista;
import br.com.nsfatima.gestao.support.infrastructure.persistence.entity.BaseAuditableEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.LocalDate;
import java.util.UUID;

/** Entidade JPA de {@link MinistroCatequista} em {@code calendario.ministros_catequistas}. */
@Entity
@Table(name = "ministros_catequistas", schema = "calendario")
public class MinistroCatequistaEntity extends BaseAuditableEntity {

    @Id
    private UUID id;

    @Column(name = "fiel_id", nullable = false, unique = true)
    private UUID fielId;

    @Column(name = "data_instituicao", nullable = false)
    private LocalDate dataInstituicao;

    @Column(name = "diocese_instituicao", nullable = false, length = 160)
    private String dioceseInstituicao;

    @Column(name = "referencia_decreto", length = 160)
    private String referenciaDecreto;

    @Column(name = "termo_protecao_menores_em")
    private LocalDate termoProtecaoMenoresEm;

    @Column(name = "termo_protecao_menores_valido_ate")
    private LocalDate termoProtecaoMenoresValidoAte;

    @Column(name = "ativo", nullable = false)
    private boolean ativo;

    protected MinistroCatequistaEntity() {
    }

    public static MinistroCatequistaEntity deDominio(MinistroCatequista m) {
        MinistroCatequistaEntity e = new MinistroCatequistaEntity();
        e.id = m.id();
        e.fielId = m.fielId();
        e.dataInstituicao = m.dataInstituicao();
        e.dioceseInstituicao = m.dioceseInstituicao();
        e.referenciaDecreto = m.referenciaDecreto();
        e.termoProtecaoMenoresEm = m.termoProtecaoMenoresEm();
        e.termoProtecaoMenoresValidoAte = m.termoProtecaoMenoresValidoAte();
        e.ativo = m.ativo();
        return e;
    }

    public MinistroCatequista paraDominio() {
        return new MinistroCatequista(
                id, fielId, dataInstituicao, dioceseInstituicao, referenciaDecreto,
                termoProtecaoMenoresEm, termoProtecaoMenoresValidoAte, ativo);
    }

    public UUID getId() {
        return id;
    }
}
