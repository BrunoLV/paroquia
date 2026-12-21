package br.com.nsfatima.gestao.dizimo.domain.model;

import br.com.nsfatima.gestao.dizimo.domain.exception.DizimoDomainException;
import br.com.nsfatima.gestao.dizimo.domain.type.MeioDevolucao;
import br.com.nsfatima.gestao.dizimo.domain.type.StatusDizimista;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.time.LocalDate;
import java.util.Objects;
import java.util.UUID;

/**
 * Raiz de agregado {@code Dizimista}. Representa a adesão livre, consciente e revogável do fiel
 * ao dízimo paroquial (CNBB Doc. 106 e Cân. 222 §1), sem duplicar PII civil já cifrada em {@code Fiel}.
 */
public final class Dizimista {

    private static final int DIA_MINIMO = 1;
    private static final int DIA_MAXIMO = 28;
    private static final int TAMANHO_MAX_NOME_INTENCAO = 150;
    private static final int TAMANHO_MAX_MOTIVO = 300;

    private final DizimistaId id;
    private final UUID fielId;
    private UUID unidadeTerritorialId;
    private final String codigoDizimista;
    private String nomeParaIntencao;
    private LocalDate dataAniversarioMatrimonio;
    private Integer diaPreferencial;
    private BigDecimal valorCompromisso;
    private MeioDevolucao meioPreferencial;
    private StatusDizimista status;
    private final LocalDate dataAdesao;
    private final ConsentimentoDizimo consentimento;
    private boolean autorizarIntencaoAniversario;
    private boolean autorizarParticipacaoSorteio;
    private String motivoStatus;

    private Dizimista(
            DizimistaId id,
            UUID fielId,
            String codigoDizimista,
            LocalDate dataAdesao,
            ConsentimentoDizimo consentimento,
            StatusDizimista status,
            DadosCadastroDizimista dados,
            String motivoStatus) {
        this.id = Objects.requireNonNull(id, "ID do dizimista é obrigatório.");
        this.fielId = Objects.requireNonNull(fielId, "Fiel vinculado é obrigatório.");
        this.codigoDizimista = exigirTexto(codigoDizimista, "Código do dizimista é obrigatório.");
        this.dataAdesao = Objects.requireNonNull(dataAdesao, "Data de adesão é obrigatória.");
        this.consentimento = Objects.requireNonNull(consentimento, "Consentimento de dízimo é obrigatório.");
        this.status = Objects.requireNonNull(status, "Status do dizimista é obrigatório.");
        this.motivoStatus = motivoStatus;
        aplicarDados(dados);
    }

    public static Dizimista cadastrar(
            UUID fielId,
            String codigoDizimista,
            LocalDate dataAdesao,
            boolean consentimentoAceito,
            DadosCadastroDizimista dados,
            Instant agora) {
        if (!consentimentoAceito) {
            throw new DizimoDomainException(
                    "É necessário aceitar o termo específico de consentimento de dízimo (LGPD Art. 11, I).");
        }
        return new Dizimista(
                DizimistaId.novo(),
                fielId,
                codigoDizimista,
                dataAdesao,
                ConsentimentoDizimo.registrar(agora),
                StatusDizimista.ATIVO,
                dados,
                null
        );
    }

    public static Dizimista reconstituir(ReconstituicaoDizimista estado) {
        return new Dizimista(
                estado.id(),
                estado.fielId(),
                estado.codigoDizimista(),
                estado.dataAdesao(),
                estado.consentimento(),
                estado.status(),
                estado.dados(),
                estado.motivoStatus()
        );
    }

    public void atualizar(DadosCadastroDizimista dados) {
        aplicarDados(dados);
    }

    /** Revoga opt-ins opcionais quando o titular retira o consentimento geral (LGPD Art. 8º, § 5º). */
    public void revogarOptInsSecundarios() {
        this.autorizarIntencaoAniversario = false;
        this.autorizarParticipacaoSorteio = false;
    }

    /** Atualiza preferências de privacidade diretamente pelo próprio fiel titular (LGPD Art. 8º, § 5º). */
    public void atualizarPreferenciasTitular(
            boolean autorizarIntencaoAniversario,
            boolean autorizarParticipacaoSorteio,
            String nomeParaIntencao) {
        this.autorizarIntencaoAniversario = autorizarIntencaoAniversario;
        this.autorizarParticipacaoSorteio = autorizarParticipacaoSorteio;
        if (nomeParaIntencao != null) {
            this.nomeParaIntencao = limparLimite(nomeParaIntencao, TAMANHO_MAX_NOME_INTENCAO);
        }
    }

    public void pausar(String motivo) {
        if (this.status == StatusDizimista.ENCERRADO) {
            throw new DizimoDomainException("Não é possível pausar um cadastro de dizimista encerrado.");
        }
        this.status = StatusDizimista.PAUSADO;
        this.motivoStatus = limparLimite(motivo, TAMANHO_MAX_MOTIVO);
    }

    public void reativar() {
        this.status = StatusDizimista.ATIVO;
        this.motivoStatus = null;
    }

    public void encerrar(String motivo) {
        this.status = StatusDizimista.ENCERRADO;
        this.autorizarIntencaoAniversario = false;
        this.autorizarParticipacaoSorteio = false;
        this.motivoStatus = limparLimite(motivo, TAMANHO_MAX_MOTIVO);
    }

    /** Desvincula dados identificadores do dizimista após anonimização irreversível do Fiel (LGPD Art. 16). */
    public void anonimizarPorLgpd() {
        this.status = StatusDizimista.ENCERRADO;
        this.nomeParaIntencao = null;
        this.dataAniversarioMatrimonio = null;
        this.autorizarIntencaoAniversario = false;
        this.autorizarParticipacaoSorteio = false;
        this.valorCompromisso = null;
        this.motivoStatus = "Anonimizado por retenção/solicitação LGPD";
    }

    public String nomeExibicaoLiturgica(String nomeFielFallback) {
        if (nomeParaIntencao != null && !nomeParaIntencao.isBlank()) {
            return nomeParaIntencao;
        }
        return nomeFielFallback != null && !nomeFielFallback.isBlank() ? nomeFielFallback : "Dizimista";
    }

    private void aplicarDados(DadosCadastroDizimista dados) {
        Objects.requireNonNull(dados, "Dados cadastrais do dizimista são obrigatórios.");
        this.unidadeTerritorialId = Objects.requireNonNull(
                dados.unidadeTerritorialId(), "Comunidade ou Matriz de acolhida é obrigatória.");
        this.nomeParaIntencao = limparLimite(dados.nomeParaIntencao(), TAMANHO_MAX_NOME_INTENCAO);
        this.dataAniversarioMatrimonio = dados.dataAniversarioMatrimonio();
        this.diaPreferencial = validarDiaPreferencial(dados.diaPreferencial());
        this.valorCompromisso = validarValorCompromisso(dados.valorCompromisso());
        this.meioPreferencial = dados.meioPreferencial();
        this.autorizarIntencaoAniversario = dados.autorizarIntencaoAniversario();
        this.autorizarParticipacaoSorteio = dados.autorizarParticipacaoSorteio();
    }

    private static Integer validarDiaPreferencial(Integer dia) {
        if (dia == null) {
            return null;
        }
        if (dia < DIA_MINIMO || dia > DIA_MAXIMO) {
            throw new DizimoDomainException("O dia preferencial deve estar entre 1 e 28.");
        }
        return dia;
    }

    private static BigDecimal validarValorCompromisso(BigDecimal valor) {
        if (valor == null) {
            return null;
        }
        if (valor.compareTo(BigDecimal.ZERO) <= 0) {
            throw new DizimoDomainException("O valor de compromisso referencial deve ser maior que zero.");
        }
        return valor.setScale(2, RoundingMode.HALF_UP);
    }

    private static String exigirTexto(String valor, String mensagem) {
        if (valor == null || valor.isBlank()) {
            throw new DizimoDomainException(mensagem);
        }
        return valor.trim();
    }

    private static String limparLimite(String valor, int max) {
        if (valor == null || valor.isBlank()) {
            return null;
        }
        String limpo = valor.trim();
        return limpo.length() > max ? limpo.substring(0, max) : limpo;
    }

    public DizimistaId getId() {
        return id;
    }

    public UUID getFielId() {
        return fielId;
    }

    public UUID getUnidadeTerritorialId() {
        return unidadeTerritorialId;
    }

    public String getCodigoDizimista() {
        return codigoDizimista;
    }

    public String getNomeParaIntencao() {
        return nomeParaIntencao;
    }

    public LocalDate getDataAniversarioMatrimonio() {
        return dataAniversarioMatrimonio;
    }

    public Integer getDiaPreferencial() {
        return diaPreferencial;
    }

    public BigDecimal getValorCompromisso() {
        return valorCompromisso;
    }

    public MeioDevolucao getMeioPreferencial() {
        return meioPreferencial;
    }

    public StatusDizimista getStatus() {
        return status;
    }

    public LocalDate getDataAdesao() {
        return dataAdesao;
    }

    public ConsentimentoDizimo getConsentimento() {
        return consentimento;
    }

    public boolean isAutorizarIntencaoAniversario() {
        return autorizarIntencaoAniversario;
    }

    public boolean isAutorizarParticipacaoSorteio() {
        return autorizarParticipacaoSorteio;
    }

    public String getMotivoStatus() {
        return motivoStatus;
    }

    /** Snapshot imutável para reconstituição a partir da camada de persistência. */
    public record ReconstituicaoDizimista(
            DizimistaId id,
            UUID fielId,
            String codigoDizimista,
            LocalDate dataAdesao,
            ConsentimentoDizimo consentimento,
            StatusDizimista status,
            DadosCadastroDizimista dados,
            String motivoStatus
    ) {
    }
}
