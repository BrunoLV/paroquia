package br.com.nsfatima.gestao.dizimo.domain.model;

import br.com.nsfatima.gestao.dizimo.domain.type.MeioDevolucao;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

/** Comando imutável para cadastro ou atualização de dados cadastrais de {@link Dizimista}. */
public record DadosCadastroDizimista(
        UUID unidadeTerritorialId,
        String nomeParaIntencao,
        LocalDate dataAniversarioMatrimonio,
        Integer diaPreferencial,
        BigDecimal valorCompromisso,
        MeioDevolucao meioPreferencial,
        boolean autorizarIntencaoAniversario,
        boolean autorizarParticipacaoSorteio
) {
}
