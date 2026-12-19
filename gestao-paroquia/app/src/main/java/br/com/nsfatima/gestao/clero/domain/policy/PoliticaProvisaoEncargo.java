package br.com.nsfatima.gestao.clero.domain.policy;

import br.com.nsfatima.gestao.clero.domain.model.FuncaoEclesiastica;

import java.util.Locale;
import java.util.Set;

/**
 * Provisão de encargo clerical é ato de governo eclesial:
 * <ul>
 *   <li>Conferir ou alterar {@code BISPO_DIOCESANO}, {@code PAROCO} ou {@code ADMINISTRADOR_PAROQUIAL}
 *       é prerrogativa exclusiva do {@code BISPO_DIOCESANO} (Cânn. 523 e 539).</li>
 *   <li>Encargos auxiliares ({@code VIGARIO_PAROQUIAL}, {@code DIACONO_AUXILIAR}, {@code EMERITO})
 *       podem ser conferidos pelo {@code BISPO_DIOCESANO} ou registrados pelo {@code PAROCO}
 *       (Cân. 547), opcionalmente com os dados do decreto episcopal.</li>
 *   <li>Secretaria e Admin técnico nunca conferem ou alteram a função de um clérigo.</li>
 * </ul>
 *
 * <p>Stateless e sem I/O.</p>
 */
public final class PoliticaProvisaoEncargo {

    private static final String PAPEL_BISPO = "bispo-diocesano";
    private static final Set<String> PAPEIS_COM_ALCADA = Set.of("paroco", PAPEL_BISPO);

    /** Funções de governo paroquial/diocesano cuja provisão é privativa do Bispo Diocesano. */
    private static final Set<FuncaoEclesiastica> FUNCOES_PROVISAO_EPISCOPAL = Set.of(
            FuncaoEclesiastica.BISPO_DIOCESANO,
            FuncaoEclesiastica.PAROCO,
            FuncaoEclesiastica.ADMINISTRADOR_PAROQUIAL);

    /** Funções que se convertem no papel global de Pároco e, por isso, não admitem mais de um titular ativo. */
    private static final Set<FuncaoEclesiastica> FUNCOES_DE_PAROCO =
            Set.of(FuncaoEclesiastica.PAROCO, FuncaoEclesiastica.ADMINISTRADOR_PAROQUIAL);

    private PoliticaProvisaoEncargo() {
    }

    /**
     * Indica se o papel do ator tem alçada para conferir ou alterar encargos auxiliares.
     *
     * @param papelAtor papel do ator (com ou sem prefixo {@code ROLE_}, em qualquer caixa e separador)
     * @return {@code true} apenas para Pároco e Bispo Diocesano
     */
    public static boolean temAlcada(String papelAtor) {
        String normalizado = normalizar(papelAtor);
        return normalizado != null && PAPEIS_COM_ALCADA.contains(normalizado);
    }

    /**
     * Indica se o ator pode conferir ou alterar a função informada (Cânn. 523, 539 e 547).
     *
     * @param papelAtor papel do ator
     * @param funcao função eclesiástica alvo
     * @return {@code true} se o ator possui competência canônica para a função
     */
    public static boolean podeConferirFuncao(String papelAtor, FuncaoEclesiastica funcao) {
        String normalizado = normalizar(papelAtor);
        if (normalizado == null || funcao == null) {
            return false;
        }
        if (FUNCOES_PROVISAO_EPISCOPAL.contains(funcao)) {
            return PAPEL_BISPO.equals(normalizado);
        }
        return PAPEIS_COM_ALCADA.contains(normalizado);
    }

    /**
     * Indica se a função exige provisão episcopal privativa.
     *
     * @param funcao função a verificar
     * @return {@code true} para Bispo Diocesano, Pároco e Administrador Paroquial
     */
    public static boolean exigeProvisaoEpiscopal(FuncaoEclesiastica funcao) {
        return funcao != null && FUNCOES_PROVISAO_EPISCOPAL.contains(funcao);
    }

    /**
     * Indica se a função se converte em Pároco e, portanto, tem titular único ativo na paróquia.
     *
     * @param funcao função a conferir
     * @return {@code true} para Pároco e Administrador Paroquial
     */
    public static boolean exigeTitularUnico(FuncaoEclesiastica funcao) {
        return FUNCOES_DE_PAROCO.contains(funcao);
    }

    /**
     * Funções que ocupam o lugar de Pároco, para a checagem de titular único.
     *
     * @return conjunto imutável de funções
     */
    public static Set<FuncaoEclesiastica> funcoesDeParoco() {
        return FUNCOES_DE_PAROCO;
    }

    private static String normalizar(String papelAtor) {
        if (papelAtor == null) {
            return null;
        }
        return papelAtor.trim().toLowerCase(Locale.ROOT).replace("role_", "").replace('_', '-');
    }
}
