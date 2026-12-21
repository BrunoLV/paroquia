package br.com.nsfatima.gestao.governanca.domain.model;

import java.util.Objects;
import java.util.UUID;

/** Modelo de domínio puro do Registro das Operações de Tratamento (ROPA — Art. 37 LGPD). */
public record RopaOperacao(
        UUID id,
        String codigo,
        String processo,
        String finalidade,
        String baseLegal,
        String categoriaDados,
        String categoriaTitulares,
        String compartilhamento,
        String prazoGuarda,
        String medidasSeguranca,
        boolean ativo) {

    public RopaOperacao {
        Objects.requireNonNull(id, "Identificador da operação ROPA é obrigatório.");
        codigo = exigir(codigo, "Código da operação ROPA é obrigatório.");
        processo = exigir(processo, "Processo da operação ROPA é obrigatório.");
        finalidade = exigir(finalidade, "Finalidade é obrigatória.");
        baseLegal = exigir(baseLegal, "Base legal é obrigatória.");
        categoriaDados = exigir(categoriaDados, "Categoria de dados é obrigatória.");
        categoriaTitulares = exigir(categoriaTitulares, "Categoria de titulares é obrigatória.");
        compartilhamento = exigir(compartilhamento, "Informação de compartilhamento é obrigatória.");
        prazoGuarda = exigir(prazoGuarda, "Prazo de guarda é obrigatório.");
        medidasSeguranca = exigir(medidasSeguranca, "Medidas de segurança são obrigatórias.");
    }

    private static String exigir(String valor, String msg) {
        if (valor == null || valor.isBlank()) {
            throw new IllegalArgumentException(msg);
        }
        return valor.trim();
    }
}
