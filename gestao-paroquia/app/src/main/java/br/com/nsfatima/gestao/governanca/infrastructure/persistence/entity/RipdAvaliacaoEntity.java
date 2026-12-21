package br.com.nsfatima.gestao.governanca.infrastructure.persistence.entity;

import br.com.nsfatima.gestao.governanca.domain.model.NivelRiscoRipd;
import br.com.nsfatima.gestao.governanca.domain.model.RipdAvaliacao;
import br.com.nsfatima.gestao.governanca.domain.model.StatusRipd;
import br.com.nsfatima.gestao.support.infrastructure.persistence.entity.BaseAuditableEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.UUID;

/** Entidade JPA do Relatório de Impacto à Proteção de Dados (RIPD — Art. 38 LGPD). */
@Entity
@Table(name = "ripd_avaliacoes", schema = "calendario")
public class RipdAvaliacaoEntity extends BaseAuditableEntity {

    @Id
    private UUID id;

    @Column(nullable = false, unique = true, length = 64)
    private String codigo;

    @Column(nullable = false, length = 200)
    private String titulo;

    @Column(name = "processo_relacionado", nullable = false, length = 200)
    private String processoRelacionado;

    @Column(name = "dados_sensiveis_envolvidos", nullable = false, columnDefinition = "TEXT")
    private String dadosSensiveisEnvolvidos;

    @Column(name = "envolve_menores", nullable = false)
    private boolean envolveMenores;

    @Enumerated(EnumType.STRING)
    @Column(name = "nivel_risco", nullable = false, length = 20)
    private NivelRiscoRipd nivelRisco;

    @Column(name = "riscos_identificados", nullable = false, columnDefinition = "TEXT")
    private String riscosIdentificados;

    @Column(name = "medidas_mitigacao", nullable = false, columnDefinition = "TEXT")
    private String medidasMitigacao;

    @Column(name = "parecer_dpo", columnDefinition = "TEXT")
    private String parecerDpo;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private StatusRipd status = StatusRipd.RASCUNHO;

    @Column(name = "revisado_em_utc")
    private Instant revisadoEmUtc;

    public RipdAvaliacao toDomain() {
        return new RipdAvaliacao(id, codigo, titulo, processoRelacionado, dadosSensiveisEnvolvidos,
                envolveMenores, nivelRisco, riscosIdentificados, medidasMitigacao, parecerDpo,
                status, revisadoEmUtc);
    }

    public void aplicar(RipdAvaliacao d) {
        this.id = d.id();
        this.codigo = d.codigo();
        this.titulo = d.titulo();
        this.processoRelacionado = d.processoRelacionado();
        this.dadosSensiveisEnvolvidos = d.dadosSensiveisEnvolvidos();
        this.envolveMenores = d.envolveMenores();
        this.nivelRisco = d.nivelRisco();
        this.riscosIdentificados = d.riscosIdentificados();
        this.medidasMitigacao = d.medidasMitigacao();
        this.parecerDpo = d.parecerDpo();
        this.status = d.status();
        this.revisadoEmUtc = d.revisadoEmUtc();
    }
}
