package br.com.nsfatima.gestao.sacramento.domain.policy;

import br.com.nsfatima.gestao.iam.domain.model.PapelGlobal;
import br.com.nsfatima.gestao.sacramento.domain.model.OperacaoSacramental;
import br.com.nsfatima.gestao.sacramento.domain.model.TipoSacramento;
import br.com.nsfatima.gestao.sacramento.domain.model.Visibilidade;

import java.util.EnumMap;
import java.util.Map;
import java.util.Set;

/**
 * Matriz de alçadas dos livros sacramentais (Cânn. 535, 397, 1053 §1 e 1133):
 *
 * <ul>
 *   <li><b>Livros paroquiais comuns</b> ({@code BATISMO}, {@code CONFIRMACAO}, {@code MATRIMONIO}):
 *       escrituração preparatória cabe a Pároco e Secretaria; fé pública (homologação, retificação,
 *       cancelamento, aprovação/remoção de vínculo) é privativa do Pároco; leitura e trilha de
 *       auditoria são abertas ao Bispo Diocesano (visita pastoral, Cân. 397 e Cân. 535 §4).</li>
 *   <li><b>Modo Cúria / Arquivo Secreto</b> ({@code ORDEM} — Cân. 1053 §1 — e {@code RESERVADO} —
 *       matrimônio secreto, Cân. 1133): competência exclusiva do {@code BISPO_DIOCESANO}.</li>
 *   <li>{@code ADMIN} nunca atua sobre atos de fé pública (RN-IAM-04). Exclusão física inexiste.</li>
 * </ul>
 */
public final class AlcadaSacramentalPolicy {

    private static final Set<PapelGlobal> PAROCO = Set.of(PapelGlobal.PAROCO);
    private static final Set<PapelGlobal> BISPO = Set.of(PapelGlobal.BISPO_DIOCESANO);
    private static final Set<PapelGlobal> PAROCO_E_BISPO = Set.of(PapelGlobal.PAROCO, PapelGlobal.BISPO_DIOCESANO);
    private static final Set<PapelGlobal> PAROCO_E_SECRETARIA = Set.of(
            PapelGlobal.PAROCO, PapelGlobal.SECRETARIA_PAROQUIAL);
    private static final Set<PapelGlobal> LEITURA = Set.of(
            PapelGlobal.PAROCO, PapelGlobal.SECRETARIA_PAROQUIAL, PapelGlobal.BISPO_DIOCESANO);

    private static final Map<OperacaoSacramental, Set<PapelGlobal>> MATRIZ_PAROQUIAL =
            new EnumMap<>(OperacaoSacramental.class);
    private static final Set<OperacaoSacramental> OPERACOES_CURIA = Set.of(
            OperacaoSacramental.LER,
            OperacaoSacramental.LAVRAR_RASCUNHO,
            OperacaoSacramental.VINCULAR,
            OperacaoSacramental.APROVAR_VINCULO,
            OperacaoSacramental.DESVINCULAR,
            OperacaoSacramental.EMITIR_CERTIDAO,
            OperacaoSacramental.HOMOLOGAR,
            OperacaoSacramental.RETIFICAR,
            OperacaoSacramental.CANCELAR,
            OperacaoSacramental.CONSULTAR_HISTORICO);

    static {
        MATRIZ_PAROQUIAL.put(OperacaoSacramental.LER, LEITURA);
        MATRIZ_PAROQUIAL.put(OperacaoSacramental.CONSULTAR_HISTORICO, PAROCO_E_BISPO);
        MATRIZ_PAROQUIAL.put(OperacaoSacramental.LAVRAR_RASCUNHO, PAROCO_E_SECRETARIA);
        MATRIZ_PAROQUIAL.put(OperacaoSacramental.VINCULAR, PAROCO_E_SECRETARIA);
        MATRIZ_PAROQUIAL.put(OperacaoSacramental.APROVAR_VINCULO, PAROCO);
        MATRIZ_PAROQUIAL.put(OperacaoSacramental.DESVINCULAR, PAROCO);
        MATRIZ_PAROQUIAL.put(OperacaoSacramental.AVERBAR_DIGITAR, PAROCO_E_SECRETARIA);
        MATRIZ_PAROQUIAL.put(OperacaoSacramental.EMITIR_CERTIDAO, PAROCO_E_SECRETARIA);
        MATRIZ_PAROQUIAL.put(OperacaoSacramental.HOMOLOGAR, PAROCO);
        MATRIZ_PAROQUIAL.put(OperacaoSacramental.HOMOLOGAR_AVERBACAO, PAROCO);
        MATRIZ_PAROQUIAL.put(OperacaoSacramental.RETIFICAR, PAROCO);
        MATRIZ_PAROQUIAL.put(OperacaoSacramental.CANCELAR, PAROCO);
    }

    /**
     * Decide se o papel pode executar a operação sobre um assento do tipo e visibilidade informados.
     *
     * @param papelArmazenado papel global resolvido do ator (código armazenado ou nome do enum)
     * @param operacao operação pretendida
     * @param tipo tipo do sacramento do assento
     * @param visibilidade visibilidade do assento (livro comum ou reservado)
     * @return {@code true} se o papel possui alçada
     */
    public boolean permitida(String papelArmazenado, OperacaoSacramental operacao,
                             TipoSacramento tipo, Visibilidade visibilidade) {
        PapelGlobal papel = PapelGlobal.fromStoredValue(papelArmazenado);
        if (papel == null || operacao == null) {
            return false;
        }
        if (exigeAlcadaEpiscopal(tipo, visibilidade)) {
            return BISPO.contains(papel) && OPERACOES_CURIA.contains(operacao);
        }
        return MATRIZ_PAROQUIAL.getOrDefault(operacao, Set.of()).contains(papel);
    }

    /**
     * Sobrecarga para operações genéricas sobre o livro paroquial comum ou reservado.
     *
     * @param papelArmazenado papel global resolvido do ator
     * @param operacao operação pretendida
     * @param visibilidade visibilidade do assento
     * @return {@code true} se o papel possui alçada
     */
    public boolean permitida(String papelArmazenado, OperacaoSacramental operacao, Visibilidade visibilidade) {
        return permitida(papelArmazenado, operacao, TipoSacramento.BATISMO, visibilidade);
    }

    /**
     * Indica se o assento pertence à competência exclusiva da Cúria Diocesana (Bispo Diocesano).
     *
     * @param tipo tipo do sacramento
     * @param visibilidade visibilidade do assento
     * @return {@code true} para {@code ORDEM} (Cân. 1053) ou {@code RESERVADO} (Cân. 1133)
     */
    public boolean exigeAlcadaEpiscopal(TipoSacramento tipo, Visibilidade visibilidade) {
        return tipo == TipoSacramento.ORDEM || visibilidade == Visibilidade.RESERVADO;
    }

    /**
     * Indica se o papel enxerga o livro reservado (matrimônio secreto, Cân. 1133).
     *
     * @param papelArmazenado papel global resolvido do ator
     * @return {@code true} apenas para {@code BISPO_DIOCESANO}
     */
    public boolean acessaLivroReservado(String papelArmazenado) {
        PapelGlobal papel = PapelGlobal.fromStoredValue(papelArmazenado);
        return papel != null && BISPO.contains(papel);
    }

    /**
     * Indica se o papel enxerga o livro de ordenações da Cúria (Cân. 1053 §1).
     *
     * @param papelArmazenado papel global resolvido do ator
     * @return {@code true} apenas para {@code BISPO_DIOCESANO}
     */
    public boolean acessaLivroOrdem(String papelArmazenado) {
        return acessaLivroReservado(papelArmazenado);
    }
}
