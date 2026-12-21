package br.com.nsfatima.gestao.catequese.infrastructure.persistence.entity;

import br.com.nsfatima.gestao.catequese.domain.model.EncontroTurma;
import br.com.nsfatima.gestao.catequese.domain.type.StatusEncontroTurma;
import br.com.nsfatima.gestao.catequese.domain.type.TipoEventoTurma;
import br.com.nsfatima.gestao.catequese.infrastructure.persistence.support.CatequeseJsonHelper;
import br.com.nsfatima.gestao.support.infrastructure.persistence.entity.BaseAuditableEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.UUID;

/** Entidade JPA da agenda vinculada da turma em {@code calendario.encontros_turma}. */
@Entity
@Table(name = "encontros_turma", schema = "calendario")
public class EncontroTurmaEntity extends BaseAuditableEntity {

    @Id
    private UUID id;

    @Column(name = "turma_id", nullable = false)
    private UUID turmaId;

    @Enumerated(EnumType.STRING)
    @Column(name = "tipo_evento_turma", nullable = false, length = 40)
    private TipoEventoTurma tipoEventoTurma;

    @Column(name = "titulo", nullable = false, length = 200)
    private String titulo;

    @Column(name = "descricao")
    private String descricao;

    @Column(name = "data_hora_inicio_utc", nullable = false)
    private Instant dataHoraInicioUtc;

    @Column(name = "data_hora_fim_utc", nullable = false)
    private Instant dataHoraFimUtc;

    @Column(name = "local_id")
    private UUID localId;

    @Column(name = "ativo_ids_json")
    private String ativoIdsJson;

    @Column(name = "evento_calendario_id")
    private UUID eventoCalendarioId;

    @Column(name = "encontro_conteudo_id")
    private UUID encontroConteudoId;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 30)
    private StatusEncontroTurma status;

    protected EncontroTurmaEntity() {
    }

    public static EncontroTurmaEntity deDominio(EncontroTurma d) {
        EncontroTurmaEntity e = new EncontroTurmaEntity();
        e.id = d.id();
        e.turmaId = d.turmaId();
        e.tipoEventoTurma = d.tipoEventoTurma();
        e.titulo = d.titulo();
        e.descricao = d.descricao();
        e.dataHoraInicioUtc = d.dataHoraInicioUtc();
        e.dataHoraFimUtc = d.dataHoraFimUtc();
        e.localId = d.localId();
        e.ativoIdsJson = CatequeseJsonHelper.paraJsonUuids(d.ativoIds());
        e.eventoCalendarioId = d.eventoCalendarioId();
        e.encontroConteudoId = d.encontroConteudoId();
        e.status = d.status();
        return e;
    }

    public EncontroTurma paraDominio() {
        return new EncontroTurma(
                id, turmaId, tipoEventoTurma, titulo, descricao, dataHoraInicioUtc, dataHoraFimUtc,
                localId, CatequeseJsonHelper.deJsonUuids(ativoIdsJson), eventoCalendarioId,
                encontroConteudoId, status);
    }

    public UUID getId() {
        return id;
    }
}
