package br.com.nsfatima.gestao.fiel.domain.policy;

import br.com.nsfatima.gestao.fiel.domain.service.ValidacaoDocumentoCivil;
import java.time.LocalDate;
import java.time.Period;
import java.time.ZoneOffset;

/**
 * Política pura e stateless de salvaguarda de menores de 18 anos (LGPD Art. 14, § 1º).
 * Quando o titular é menor e há aceite de consentimento, exige nome e CPF estritamente válido do responsável legal.
 */
public final class PoliticaSalvaguardaMenor {

    private PoliticaSalvaguardaMenor() {
    }

    public static boolean ehMenor(LocalDate dataNascimento) {
        return dataNascimento != null
                && Period.between(dataNascimento, LocalDate.now(ZoneOffset.UTC)).getYears() < 18;
    }

    public static void validar(
            LocalDate dataNascimento,
            boolean termoAceito,
            String responsavelNome,
            String responsavelCpf,
            ValidacaoDocumentoCivil validacao) {
        if (!termoAceito || !ehMenor(dataNascimento)) {
            return;
        }
        if (responsavelNome == null || responsavelNome.isBlank()) {
            throw new IllegalArgumentException(
                    "Nome do responsável legal é obrigatório para consentimento de menor de 18 anos (Art. 14 LGPD).");
        }
        if (!validacao.cpfEstritamenteValido(responsavelCpf)) {
            throw new IllegalArgumentException(
                    "CPF do responsável legal inválido para consentimento de menor de 18 anos (Art. 14 LGPD).");
        }
    }
}
