package br.com.nsfatima.gestao.organizacao.domain.model;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

/** Comando puro de criação ou atualização de unidade territorial. */
public record UnidadeTerritorialComando(
        String nome,
        TipoUnidadeTerritorial tipo,
        String contato,
        boolean ativo,
        UUID parentId,
        String padroeiro,
        String dataFestaPadroeira,
        LocalDate dataDedicacaoAltar,
        Boolean possuiSacrario,
        Boolean possuiPiaBatismal,
        UUID clerigoResponsavelId,
        String cnpj,
        String inscricaoMunicipal,
        String inscricaoImobiliariaIptu,
        String processoImunidadeIptu,
        String cartorioRgi,
        String matriculaImovel,
        String tipoAquisicao,
        BigDecimal areaTerrenoM2,
        BigDecimal areaConstruidaM2,
        String avcbNumero,
        LocalDate avcbValidade,
        Integer lotacaoMaximaBombeiros,
        String codigoConsumidorEnergia,
        String codigoConsumidorAgua,
        String telefone,
        String email,
        String enderecoCep,
        String enderecoLogradouro,
        String enderecoNumero,
        String enderecoComplemento,
        String enderecoBairro,
        String enderecoCidade,
        String enderecoUf
) {
}
