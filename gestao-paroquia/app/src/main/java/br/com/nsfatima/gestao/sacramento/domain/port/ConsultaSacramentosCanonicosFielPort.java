package br.com.nsfatima.gestao.sacramento.domain.port;

import java.util.UUID;

/**
 * Porta pura de leitura (somente consulta) dos sacramentos canônicos já atestados em assento selado
 * para um fiel, consumida por outros contextos como critério de elegibilidade sem editar o livro (Cân. 535).
 */
public interface ConsultaSacramentosCanonicosFielPort {

    /**
     * Sacramentos comprovados por assento {@code SEALED} com vínculo aprovado ao fiel. A Primeira Eucaristia só consta
     * se a paróquia mantém o livro facultativo.
     */
    record SacramentosCanonicos(boolean batizado, boolean primeiraEucaristia, boolean crismado) {
    }

    SacramentosCanonicos consultar(UUID fielId);
}
