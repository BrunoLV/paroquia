package br.com.nsfatima.gestao.organizacao.domain.model;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Objects;
import java.util.UUID;

/**
 * Agregado Raiz representando uma Unidade Territorial física da paróquia (Igreja Matriz ou Capela/Comunidade).
 * Contém dados canônicos, civis, prediais e regulatórios.
 */
public class UnidadeTerritorial {
    private static final String MSG_ID_OBRIGATORIO = "ID da unidade é obrigatório.";
    private static final String MSG_NOME_OBRIGATORIO = "Nome da unidade é obrigatório.";
    private static final String MSG_TIPO_OBRIGATORIO = "Tipo da unidade é obrigatório.";

    private final UUID id;
    private String nome;
    private TipoUnidadeTerritorial tipo;
    private boolean ativo;
    private UUID parentId;

    // Canônico
    private String padroeiro;
    private String dataFestaPadroeira;
    private LocalDate dataDedicacaoAltar;
    private boolean possuiSacrario;
    private boolean possuiPiaBatismal;
    private UUID clerigoResponsavelId;

    // Fiscal e Imobiliário
    private String cnpj;
    private String inscricaoMunicipal;
    private String inscricaoImobiliariaIptu;
    private String processoImunidadeIptu;
    private String cartorioRgi;
    private String matriculaImovel;
    private String tipoAquisicao;
    private BigDecimal areaTerrenoM2;
    private BigDecimal areaConstruidaM2;

    // Segurança e Concessionárias
    private String avcbNumero;
    private LocalDate avcbValidade;
    private Integer lotacaoMaximaBombeiros;
    private String codigoConsumidorEnergia;
    private String codigoConsumidorAgua;

    // Contato e Endereço
    private String telefone;
    private String email;
    private EnderecoUnidade endereco;

    /** Construtor para compatibilidade legada. */
    public UnidadeTerritorial(UUID id, String nome, TipoUnidadeTerritorial tipo, String contato,
                              boolean ativo, UUID parentId) {
        this.id = Objects.requireNonNull(id, MSG_ID_OBRIGATORIO);
        this.nome = Objects.requireNonNull(nome, MSG_NOME_OBRIGATORIO).trim();
        this.tipo = Objects.requireNonNull(tipo, MSG_TIPO_OBRIGATORIO);
        this.telefone = contato != null ? contato.trim() : null;
        this.ativo = ativo;
        this.parentId = parentId;
        this.possuiSacrario = true;
        this.possuiPiaBatismal = (tipo == TipoUnidadeTerritorial.MATRIZ);
        this.endereco = EnderecoUnidade.vazio();
        validarInvariantes();
    }

    /** Construtor completo com todos os metadados canônicos, civis e regulatórios. */
    public UnidadeTerritorial(UUID id, String nome, TipoUnidadeTerritorial tipo, boolean ativo, UUID parentId,
                              String padroeiro, String dataFestaPadroeira, LocalDate dataDedicacaoAltar,
                              boolean possuiSacrario, boolean possuiPiaBatismal, UUID clerigoResponsavelId,
                              String cnpj, String inscricaoMunicipal, String inscricaoImobiliariaIptu,
                              String processoImunidadeIptu, String cartorioRgi, String matriculaImovel,
                              String tipoAquisicao, BigDecimal areaTerrenoM2, BigDecimal areaConstruidaM2,
                              String avcbNumero, LocalDate avcbValidade, Integer lotacaoMaximaBombeiros,
                              String codigoConsumidorEnergia, String codigoConsumidorAgua,
                              String telefone, String email, EnderecoUnidade endereco) {
        this.id = Objects.requireNonNull(id, MSG_ID_OBRIGATORIO);
        this.nome = Objects.requireNonNull(nome, MSG_NOME_OBRIGATORIO).trim();
        this.tipo = Objects.requireNonNull(tipo, MSG_TIPO_OBRIGATORIO);
        this.ativo = ativo;
        this.parentId = parentId;
        this.padroeiro = normalizarTexto(padroeiro);
        this.dataFestaPadroeira = normalizarTexto(dataFestaPadroeira);
        this.dataDedicacaoAltar = dataDedicacaoAltar;
        this.possuiSacrario = possuiSacrario;
        this.possuiPiaBatismal = possuiPiaBatismal;
        this.clerigoResponsavelId = clerigoResponsavelId;
        this.cnpj = normalizarTexto(cnpj);
        this.inscricaoMunicipal = normalizarTexto(inscricaoMunicipal);
        this.inscricaoImobiliariaIptu = normalizarTexto(inscricaoImobiliariaIptu);
        this.processoImunidadeIptu = normalizarTexto(processoImunidadeIptu);
        this.cartorioRgi = normalizarTexto(cartorioRgi);
        this.matriculaImovel = normalizarTexto(matriculaImovel);
        this.tipoAquisicao = normalizarTexto(tipoAquisicao);
        this.areaTerrenoM2 = areaTerrenoM2;
        this.areaConstruidaM2 = areaConstruidaM2;
        this.avcbNumero = normalizarTexto(avcbNumero);
        this.avcbValidade = avcbValidade;
        this.lotacaoMaximaBombeiros = lotacaoMaximaBombeiros;
        this.codigoConsumidorEnergia = normalizarTexto(codigoConsumidorEnergia);
        this.codigoConsumidorAgua = normalizarTexto(codigoConsumidorAgua);
        this.telefone = normalizarTexto(telefone);
        this.email = normalizarTexto(email);
        this.endereco = endereco != null ? endereco : EnderecoUnidade.vazio();
        validarInvariantes();
    }

    /** Atualiza os dados cadastrais, canônicos e prediais a partir de um comando imutável. */
    public void atualizar(UnidadeTerritorialComando comando) {
        Objects.requireNonNull(comando, "Comando de atualização é obrigatório.");
        this.nome = Objects.requireNonNull(comando.nome(), MSG_NOME_OBRIGATORIO).trim();
        this.tipo = Objects.requireNonNull(comando.tipo(), MSG_TIPO_OBRIGATORIO);
        this.ativo = comando.ativo();
        this.parentId = comando.parentId();
        this.padroeiro = normalizarTexto(comando.padroeiro());
        this.dataFestaPadroeira = normalizarTexto(comando.dataFestaPadroeira());
        this.dataDedicacaoAltar = comando.dataDedicacaoAltar();
        this.possuiSacrario = Boolean.TRUE.equals(comando.possuiSacrario());
        this.possuiPiaBatismal = Boolean.TRUE.equals(comando.possuiPiaBatismal());
        this.clerigoResponsavelId = comando.clerigoResponsavelId();
        this.cnpj = normalizarTexto(comando.cnpj());
        this.inscricaoMunicipal = normalizarTexto(comando.inscricaoMunicipal());
        this.inscricaoImobiliariaIptu = normalizarTexto(comando.inscricaoImobiliariaIptu());
        this.processoImunidadeIptu = normalizarTexto(comando.processoImunidadeIptu());
        this.cartorioRgi = normalizarTexto(comando.cartorioRgi());
        this.matriculaImovel = normalizarTexto(comando.matriculaImovel());
        this.tipoAquisicao = normalizarTexto(comando.tipoAquisicao());
        this.areaTerrenoM2 = comando.areaTerrenoM2();
        this.areaConstruidaM2 = comando.areaConstruidaM2();
        this.avcbNumero = normalizarTexto(comando.avcbNumero());
        this.avcbValidade = comando.avcbValidade();
        this.lotacaoMaximaBombeiros = comando.lotacaoMaximaBombeiros();
        this.codigoConsumidorEnergia = normalizarTexto(comando.codigoConsumidorEnergia());
        this.codigoConsumidorAgua = normalizarTexto(comando.codigoConsumidorAgua());
        this.telefone = normalizarTexto(comando.telefone());
        this.email = normalizarTexto(comando.email());
        this.endereco = new EnderecoUnidade(
                comando.enderecoCep(), comando.enderecoLogradouro(), comando.enderecoNumero(),
                comando.enderecoComplemento(), comando.enderecoBairro(),
                comando.enderecoCidade(), comando.enderecoUf());
        validarInvariantes();
    }

    private static String normalizarTexto(String valor) {
        return valor != null ? valor.trim() : null;
    }

    private void validarInvariantes() {
        if (tipo == TipoUnidadeTerritorial.MATRIZ) {
            this.possuiSacrario = true;
            this.possuiPiaBatismal = true;
        }
        if (parentId != null && parentId.equals(id)) {
            throw new IllegalArgumentException("Uma unidade territorial não pode ser mãe de si mesma.");
        }
    }

    public UUID getId() {
        return id;
    }

    public String getNome() {
        return nome;
    }

    public TipoUnidadeTerritorial getTipo() {
        return tipo;
    }

    public boolean isAtivo() {
        return ativo;
    }

    public UUID getParentId() {
        return parentId;
    }

    public String getPadroeiro() {
        return padroeiro;
    }

    public String getDataFestaPadroeira() {
        return dataFestaPadroeira;
    }

    public LocalDate getDataDedicacaoAltar() {
        return dataDedicacaoAltar;
    }

    public boolean isPossuiSacrario() {
        return possuiSacrario;
    }

    public boolean isPossuiPiaBatismal() {
        return possuiPiaBatismal;
    }

    public UUID getClerigoResponsavelId() {
        return clerigoResponsavelId;
    }

    public String getCnpj() {
        return cnpj;
    }

    public String getInscricaoMunicipal() {
        return inscricaoMunicipal;
    }

    public String getInscricaoImobiliariaIptu() {
        return inscricaoImobiliariaIptu;
    }

    public String getProcessoImunidadeIptu() {
        return processoImunidadeIptu;
    }

    public String getCartorioRgi() {
        return cartorioRgi;
    }

    public String getMatriculaImovel() {
        return matriculaImovel;
    }

    public String getTipoAquisicao() {
        return tipoAquisicao;
    }

    public BigDecimal getAreaTerrenoM2() {
        return areaTerrenoM2;
    }

    public BigDecimal getAreaConstruidaM2() {
        return areaConstruidaM2;
    }

    public String getAvcbNumero() {
        return avcbNumero;
    }

    public LocalDate getAvcbValidade() {
        return avcbValidade;
    }

    public Integer getLotacaoMaximaBombeiros() {
        return lotacaoMaximaBombeiros;
    }

    public String getCodigoConsumidorEnergia() {
        return codigoConsumidorEnergia;
    }

    public String getCodigoConsumidorAgua() {
        return codigoConsumidorAgua;
    }

    public String getTelefone() {
        return telefone;
    }

    public String getEmail() {
        return email;
    }

    public EnderecoUnidade getEndereco() {
        return endereco;
    }

    /** Retrocompatibilidade. */
    public String getContato() {
        return telefone != null ? telefone : email;
    }
}
