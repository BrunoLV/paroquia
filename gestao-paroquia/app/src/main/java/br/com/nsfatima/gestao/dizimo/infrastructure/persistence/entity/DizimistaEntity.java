package br.com.nsfatima.gestao.dizimo.infrastructure.persistence.entity;

import br.com.nsfatima.gestao.dizimo.domain.model.ConsentimentoDizimo;
import br.com.nsfatima.gestao.dizimo.domain.model.DadosCadastroDizimista;
import br.com.nsfatima.gestao.dizimo.domain.model.Dizimista;
import br.com.nsfatima.gestao.dizimo.domain.model.DizimistaId;
import br.com.nsfatima.gestao.dizimo.domain.type.MeioDevolucao;
import br.com.nsfatima.gestao.dizimo.domain.type.StatusDizimista;
import br.com.nsfatima.gestao.support.infrastructure.crypto.EncryptedLocalDateConverter;
import br.com.nsfatima.gestao.support.infrastructure.crypto.EncryptedStringConverter;
import br.com.nsfatima.gestao.support.infrastructure.persistence.entity.BaseAuditableEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Convert;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

/** Entidade JPA de {@link Dizimista} em {@code calendario.dizimistas}. */
@Entity
@Table(name = "dizimistas", schema = "calendario")
public class DizimistaEntity extends BaseAuditableEntity {

    @Id
    private UUID id;

    @Column(name = "fiel_id", nullable = false, unique = true)
    private UUID fielId;

    @Column(name = "unidade_territorial_id", nullable = false)
    private UUID unidadeTerritorialId;

    @Column(name = "codigo_dizimista", nullable = false, unique = true, length = 20)
    private String codigoDizimista;

    @Convert(converter = EncryptedStringConverter.class)
    @Column(name = "nome_para_intencao", length = 512)
    private String nomeParaIntencao;

    @Convert(converter = EncryptedLocalDateConverter.class)
    @Column(name = "data_aniversario_matrimonio", length = 512)
    private LocalDate dataAniversarioMatrimonio;

    @Column(name = "dia_preferencial")
    private Short diaPreferencial;

    @Column(name = "valor_compromisso", precision = 19, scale = 2)
    private BigDecimal valorCompromisso;

    @Enumerated(EnumType.STRING)
    @Column(name = "meio_preferencial", length = 30)
    private MeioDevolucao meioPreferencial;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 20)
    private StatusDizimista status;

    @Column(name = "data_adesao", nullable = false)
    private LocalDate dataAdesao;

    @Column(name = "consentimento_aceito", nullable = false)
    private boolean consentimentoAceito;

    @Column(name = "consentimento_data_hora_utc", nullable = false)
    private Instant consentimentoDataHoraUtc;

    @Column(name = "consentimento_versao", nullable = false, length = 20)
    private String consentimentoVersao;

    @Column(name = "autorizar_intencao_aniversario", nullable = false)
    private boolean autorizarIntencaoAniversario;

    @Column(name = "autorizar_participacao_sorteio", nullable = false)
    private boolean autorizarParticipacaoSorteio;

    @Column(name = "motivo_status", length = 300)
    private String motivoStatus;

    protected DizimistaEntity() {
    }

    public static DizimistaEntity deDominio(Dizimista dizimista) {
        DizimistaEntity entity = new DizimistaEntity();
        entity.id = dizimista.getId().value();
        entity.fielId = dizimista.getFielId();
        entity.unidadeTerritorialId = dizimista.getUnidadeTerritorialId();
        entity.codigoDizimista = dizimista.getCodigoDizimista();
        entity.nomeParaIntencao = dizimista.getNomeParaIntencao();
        entity.dataAniversarioMatrimonio = dizimista.getDataAniversarioMatrimonio();
        entity.diaPreferencial = dizimista.getDiaPreferencial() == null
                ? null
                : dizimista.getDiaPreferencial().shortValue();
        entity.valorCompromisso = dizimista.getValorCompromisso();
        entity.meioPreferencial = dizimista.getMeioPreferencial();
        entity.status = dizimista.getStatus();
        entity.dataAdesao = dizimista.getDataAdesao();
        entity.consentimentoAceito = dizimista.getConsentimento().aceito();
        entity.consentimentoDataHoraUtc = dizimista.getConsentimento().dataHoraUtc();
        entity.consentimentoVersao = dizimista.getConsentimento().versaoTermo();
        entity.autorizarIntencaoAniversario = dizimista.isAutorizarIntencaoAniversario();
        entity.autorizarParticipacaoSorteio = dizimista.isAutorizarParticipacaoSorteio();
        entity.motivoStatus = dizimista.getMotivoStatus();
        return entity;
    }

    public Dizimista paraDominio() {
        return Dizimista.reconstituir(new Dizimista.ReconstituicaoDizimista(
                new DizimistaId(id),
                fielId,
                codigoDizimista,
                dataAdesao,
                new ConsentimentoDizimo(consentimentoAceito, consentimentoDataHoraUtc, consentimentoVersao),
                status,
                new DadosCadastroDizimista(
                        unidadeTerritorialId,
                        nomeParaIntencao,
                        dataAniversarioMatrimonio,
                        diaPreferencial == null ? null : diaPreferencial.intValue(),
                        valorCompromisso,
                        meioPreferencial,
                        autorizarIntencaoAniversario,
                        autorizarParticipacaoSorteio
                ),
                motivoStatus
        ));
    }

    public UUID getId() {
        return id;
    }

    public UUID getFielId() {
        return fielId;
    }
}
