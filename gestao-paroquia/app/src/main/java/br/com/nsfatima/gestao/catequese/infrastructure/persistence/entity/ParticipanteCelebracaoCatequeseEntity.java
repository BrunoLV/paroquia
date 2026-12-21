package br.com.nsfatima.gestao.catequese.infrastructure.persistence.entity;

import br.com.nsfatima.gestao.support.infrastructure.crypto.EncryptedStringConverter;
import br.com.nsfatima.gestao.support.infrastructure.persistence.entity.BaseAuditableEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Convert;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.util.UUID;

/** Entidade JPA de participante de celebração em {@code calendario.participantes_celebracao_catequese}. */
@Entity
@Table(name = "participantes_celebracao_catequese", schema = "calendario")
public class ParticipanteCelebracaoCatequeseEntity extends BaseAuditableEntity {

    @Id
    private UUID id;

    @Column(name = "agendamento_id", nullable = false)
    private UUID agendamentoId;

    @Column(name = "inscricao_id", nullable = false)
    private UUID inscricaoId;

    @Convert(converter = EncryptedStringConverter.class)
    @Column(name = "padrinho_nome", length = 512)
    private String padrinhoNome;

    @Column(name = "padrinho_confirmado", nullable = false)
    private boolean padrinhoConfirmado;

    @Column(name = "presente_na_celebracao", nullable = false)
    private boolean presenteNaCelebracao;

    @Column(name = "assento_sacramental_id")
    private UUID assentoSacramentalId;

    public ParticipanteCelebracaoCatequeseEntity() {
    }

    public UUID getId() {
        return id;
    }

    public void setId(UUID id) {
        this.id = id;
    }

    public UUID getAgendamentoId() {
        return agendamentoId;
    }

    public void setAgendamentoId(UUID agendamentoId) {
        this.agendamentoId = agendamentoId;
    }

    public UUID getInscricaoId() {
        return inscricaoId;
    }

    public void setInscricaoId(UUID inscricaoId) {
        this.inscricaoId = inscricaoId;
    }

    public String getPadrinhoNome() {
        return padrinhoNome;
    }

    public void setPadrinhoNome(String padrinhoNome) {
        this.padrinhoNome = padrinhoNome;
    }

    public boolean isPadrinhoConfirmado() {
        return padrinhoConfirmado;
    }

    public void setPadrinhoConfirmado(boolean padrinhoConfirmado) {
        this.padrinhoConfirmado = padrinhoConfirmado;
    }

    public boolean isPresenteNaCelebracao() {
        return presenteNaCelebracao;
    }

    public void setPresenteNaCelebracao(boolean presenteNaCelebracao) {
        this.presenteNaCelebracao = presenteNaCelebracao;
    }

    public UUID getAssentoSacramentalId() {
        return assentoSacramentalId;
    }

    public void setAssentoSacramentalId(UUID assentoSacramentalId) {
        this.assentoSacramentalId = assentoSacramentalId;
    }
}
