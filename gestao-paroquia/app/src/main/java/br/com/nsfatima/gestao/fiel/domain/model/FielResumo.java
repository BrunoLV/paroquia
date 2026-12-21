package br.com.nsfatima.gestao.fiel.domain.model;

import java.time.LocalDate;
import java.util.UUID;

/**
 * Projeção mínima e pura do cadastro de fiel para colaboração inter-contextos sem expor entidades JPA
 * nem documentos civis sensíveis (CPF/RG/endereço).
 *
 * @param id identificador do fiel
 * @param nome nome cadastrado
 * @param dataNascimento data de nascimento (pode ser nula)
 * @param email e-mail de contato (pode ser nulo)
 * @param celular telefone celular de contato (pode ser nulo)
 * @param ativo indica se o cadastro está ativo
 * @param permitirDivulgacaoAniversario autorização LGPD do titular para menção em aniversariantes
 */
public record FielResumo(
        UUID id,
        String nome,
        LocalDate dataNascimento,
        String email,
        String celular,
        boolean ativo,
        boolean permitirDivulgacaoAniversario
) {
}
