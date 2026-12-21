package br.com.nsfatima.gestao.catequese.infrastructure.persistence.entity;

import br.com.nsfatima.gestao.catequese.domain.model.InscricaoCatequese;
import br.com.nsfatima.gestao.catequese.domain.model.InscricaoCatequese.DadosAdmissaoTardia;
import br.com.nsfatima.gestao.catequese.domain.model.InscricaoCatequese.DadosBatismoPrevio;
import br.com.nsfatima.gestao.catequese.domain.model.InscricaoCatequese.DadosResponsavelLegal;
import br.com.nsfatima.gestao.catequese.domain.type.CondicaoCatecumenal;
import br.com.nsfatima.gestao.catequese.domain.type.ModalidadeCatequese;
import br.com.nsfatima.gestao.catequese.domain.type.StatusInscricaoCatequese;
import br.com.nsfatima.gestao.support.infrastructure.crypto.EncryptedStringConverter;
import br.com.nsfatima.gestao.support.infrastructure.persistence.entity.BaseAuditableEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Convert;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

/** Entidade JPA de inscrição de catequese em {@code calendario.inscricoes_catequese}. */
@Entity
@Table(name = "inscricoes_catequese", schema = "calendario")
public class InscricaoCatequeseEntity extends BaseAuditableEntity {

    @Id
    private UUID id;

    @Column(name = "turma_id")
    private UUID turmaId;

    @Column(name = "catequizando_fiel_id", nullable = false)
    private UUID catequizandoFielId;

    @Enumerated(EnumType.STRING)
    @Column(name = "modalidade", nullable = false, length = 40)
    private ModalidadeCatequese modalidade;

    @Column(name = "unidade_territorial_id", nullable = false)
    private UUID unidadeTerritorialId;

    @Column(name = "data_inscricao", nullable = false)
    private LocalDate dataInscricao;

    @Column(name = "ja_batizado", nullable = false)
    private boolean jaBatizado;

    @Column(name = "ja_fez_primeira_eucaristia", nullable = false)
    private boolean jaFezPrimeiraEucaristia;

    @Column(name = "ja_crismado", nullable = false)
    private boolean jaCrismado;

    @Enumerated(EnumType.STRING)
    @Column(name = "condicao_catecumenal", nullable = false, length = 40)
    private CondicaoCatecumenal condicaoCatecumenal;

    @Column(name = "paroquia_batismo", length = 160)
    private String paroquiaBatismo;

    @Column(name = "diocese_batismo", length = 160)
    private String dioceseBatismo;

    @Column(name = "livro_batismo", length = 40)
    private String livroBatismo;

    @Column(name = "folha_batismo", length = 40)
    private String folhaBatismo;

    @Column(name = "termo_batismo", length = 40)
    private String termoBatismo;

    @Column(name = "responsavel_fiel_id")
    private UUID responsavelFielId;

    @Convert(converter = EncryptedStringConverter.class)
    @Column(name = "responsavel_nome", length = 512)
    private String responsavelNome;

    @Convert(converter = EncryptedStringConverter.class)
    @Column(name = "responsavel_cpf", length = 512)
    private String responsavelCpf;

    @Column(name = "parentesco_responsavel", length = 60)
    private String parentescoResponsavel;

    @Column(name = "consentimento_lgpd_aceito", nullable = false)
    private boolean consentimentoLgpdAceito;

    @Column(name = "consentimento_data_hora_utc")
    private Instant consentimentoDataHoraUtc;

    @Convert(converter = EncryptedStringConverter.class)
    @Column(name = "necessidade_adaptacao_pedagogica")
    private String necessidadeAdaptacaoPedagogica;

    @Convert(converter = EncryptedStringConverter.class)
    @Column(name = "observacao_acompanhamento")
    private String observacaoAcompanhamento;

    @Column(name = "admissao_tardia", nullable = false)
    private boolean admissaoTardia;

    @Convert(converter = EncryptedStringConverter.class)
    @Column(name = "motivo_admissao_tardia")
    private String motivoAdmissaoTardia;

    @Convert(converter = EncryptedStringConverter.class)
    @Column(name = "parecer_discernimento")
    private String parecerDiscernimento;

    @Column(name = "discernimento_decidido_por", length = 128)
    private String discernimentoDecididoPor;

    @Column(name = "discernimento_decidido_em_utc")
    private Instant discernimentoDecididoEmUtc;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 40)
    private StatusInscricaoCatequese status;

    protected InscricaoCatequeseEntity() {
    }

    public static InscricaoCatequeseEntity deDominio(InscricaoCatequese i) {
        InscricaoCatequeseEntity e = new InscricaoCatequeseEntity();
        e.id = i.id();
        e.turmaId = i.turmaId();
        e.catequizandoFielId = i.catequizandoFielId();
        e.modalidade = i.modalidade();
        e.unidadeTerritorialId = i.unidadeTerritorialId();
        e.dataInscricao = i.dataInscricao();
        e.jaBatizado = i.batismoPrevio().jaBatizado();
        e.jaFezPrimeiraEucaristia = i.batismoPrevio().jaFezPrimeiraEucaristia();
        e.jaCrismado = i.batismoPrevio().jaCrismado();
        e.condicaoCatecumenal = i.batismoPrevio().condicaoCatecumenal();
        e.paroquiaBatismo = i.batismoPrevio().paroquiaBatismo();
        e.dioceseBatismo = i.batismoPrevio().dioceseBatismo();
        e.livroBatismo = i.batismoPrevio().livroBatismo();
        e.folhaBatismo = i.batismoPrevio().folhaBatismo();
        e.termoBatismo = i.batismoPrevio().termoBatismo();
        if (i.responsavel() != null) {
            e.responsavelFielId = i.responsavel().fielId();
            e.responsavelNome = i.responsavel().nome();
            e.responsavelCpf = i.responsavel().cpf();
            e.parentescoResponsavel = i.responsavel().parentesco();
        }
        e.consentimentoLgpdAceito = i.consentimentoLgpdAceito();
        e.consentimentoDataHoraUtc = i.consentimentoDataHoraUtc();
        e.necessidadeAdaptacaoPedagogica = i.necessidadeAdaptacaoPedagogica();
        e.observacaoAcompanhamento = i.observacaoAcompanhamento();
        e.admissaoTardia = i.admissaoTardia().tardia();
        e.motivoAdmissaoTardia = i.admissaoTardia().motivo();
        e.parecerDiscernimento = i.admissaoTardia().parecerDiscernimento();
        e.discernimentoDecididoPor = i.admissaoTardia().decididoPor();
        e.discernimentoDecididoEmUtc = i.admissaoTardia().decididoEmUtc();
        e.status = i.status();
        return e;
    }

    public InscricaoCatequese paraDominio() {
        return new InscricaoCatequese(
                id,
                turmaId,
                catequizandoFielId,
                modalidade,
                unidadeTerritorialId,
                dataInscricao,
                new DadosBatismoPrevio(
                        jaBatizado,
                        jaFezPrimeiraEucaristia,
                        jaCrismado,
                        condicaoCatecumenal,
                        paroquiaBatismo,
                        dioceseBatismo,
                        livroBatismo,
                        folhaBatismo,
                        termoBatismo),
                new DadosResponsavelLegal(
                        responsavelFielId,
                        responsavelNome,
                        responsavelCpf,
                        parentescoResponsavel),
                consentimentoLgpdAceito,
                consentimentoDataHoraUtc,
                necessidadeAdaptacaoPedagogica,
                observacaoAcompanhamento,
                new DadosAdmissaoTardia(
                        admissaoTardia,
                        motivoAdmissaoTardia,
                        parecerDiscernimento,
                        discernimentoDecididoPor,
                        discernimentoDecididoEmUtc),
                status);
    }

    public UUID getId() {
        return id;
    }
}
