package br.com.nsfatima.gestao.dizimo.domain.policy;

import br.com.nsfatima.gestao.dizimo.domain.type.NivelAcessoDizimo;
import br.com.nsfatima.gestao.support.domain.security.AutoridadeNormalizer;
import java.time.YearMonth;
import java.util.Locale;
import java.util.Set;
import java.util.UUID;

/**
 * Policy stateless e zero-I/O que aplica RBAC + ABAC do módulo Dízimo (LGPD, CIC 1983 e RN-IAM-04):
 * <ul>
 *   <li>{@code ADMIN} técnico é estritamente bloqueado ({@link NivelAcessoDizimo#NEGADO});</li>
 *   <li>{@code PAROCO}/{@code BISPO_DIOCESANO} têm alçada plena e estornam qualquer competência;</li>
 *   <li>{@code SECRETARIA_PAROQUIAL} gere cadastro/lançamentos e estorna apenas o mês corrente;</li>
 *   <li>{@code MEMBRO_CONSELHO_ECONOMICO} (CAEP, Cân. 537) audita valores e relatório gerencial em leitura;</li>
 *   <li>Agentes vinculados à Pastoral do Dízimo atuam no escopo de suas comunidades sem relatório gerencial;</li>
 *   <li>{@code FIEL} acessa exclusivamente o próprio histórico ("Meu Dízimo").</li>
 * </ul>
 */
public final class PoliticaAcessoDizimo {

    public DecisaoAcesso resolver(EntradaAcesso entrada) {
        String raw = AutoridadeNormalizer.semPrefixoRole(entrada.papel());
        String papel = raw == null ? "" : raw.trim().toUpperCase(Locale.ROOT).replace('-', '_');
        if (papel.equals("ADMIN") || papel.endsWith("_ADMIN")) {
            return DecisaoAcesso.negado();
        }
        if (papel.equals("PAROCO") || papel.equals("BISPO_DIOCESANO")) {
            return new DecisaoAcesso(NivelAcessoDizimo.PLENO, Set.of(), true, false);
        }
        if (papel.equals("SECRETARIA_PAROQUIAL")) {
            return new DecisaoAcesso(NivelAcessoDizimo.SECRETARIA, Set.of(), true, false);
        }
        if (papel.equals("MEMBRO_CONSELHO_ECONOMICO") || papel.endsWith("_MEMBRO_CONSELHO_ECONOMICO")) {
            return new DecisaoAcesso(NivelAcessoDizimo.CONTABIL_CAEP, Set.of(), true, false);
        }
        if (entrada.vinculadoPastoralDizimo() && !entrada.unidadesEscopo().isEmpty()) {
            boolean coordenador = papel.equals("COORDENADOR") || papel.endsWith("_COORDENADOR");
            return new DecisaoAcesso(
                    NivelAcessoDizimo.PASTORAL_COMUNIDADE, entrada.unidadesEscopo(), false, coordenador);
        }
        if (papel.equals("VIGARIO") || papel.equals("DIACONO_PAROQUIAL")) {
            return new DecisaoAcesso(NivelAcessoDizimo.CLERO_CONSULTIVO, Set.of(), false, false);
        }
        if (entrada.fielId() != null) {
            return new DecisaoAcesso(NivelAcessoDizimo.PROPRIO_FIEL, Set.of(), false, false);
        }
        return DecisaoAcesso.negado();
    }

    public record EntradaAcesso(
            String papel,
            UUID fielId,
            boolean vinculadoPastoralDizimo,
            Set<UUID> unidadesEscopo
    ) {
    }

    public record DecisaoAcesso(
            NivelAcessoDizimo nivel,
            Set<UUID> unidadesEscopo,
            boolean escopoGlobalFinanceiro,
            boolean coordenadorPastoralDizimo
    ) {

        public static DecisaoAcesso negado() {
            return new DecisaoAcesso(NivelAcessoDizimo.NEGADO, Set.of(), false, false);
        }

        public boolean podeAcessarModulo() {
            return nivel != NivelAcessoDizimo.NEGADO;
        }

        public boolean podeListarDizimistas() {
            return nivel == NivelAcessoDizimo.PLENO
                    || nivel == NivelAcessoDizimo.SECRETARIA
                    || nivel == NivelAcessoDizimo.CONTABIL_CAEP
                    || nivel == NivelAcessoDizimo.PASTORAL_COMUNIDADE;
        }

        public boolean podeGerenciarDizimistas() {
            return nivel == NivelAcessoDizimo.PLENO
                    || nivel == NivelAcessoDizimo.SECRETARIA
                    || nivel == NivelAcessoDizimo.PASTORAL_COMUNIDADE;
        }

        public boolean podeRegistrarDevolucao() {
            return podeGerenciarDizimistas();
        }

        public boolean podeEstornar(YearMonth competencia, YearMonth competenciaAtual) {
            return nivel == NivelAcessoDizimo.PLENO
                    || (nivel == NivelAcessoDizimo.SECRETARIA && competencia.equals(competenciaAtual));
        }

        public boolean podeVerValoresFinanceiros() {
            return escopoGlobalFinanceiro;
        }

        public boolean podeVerRelatorioGerencial() {
            return nivel == NivelAcessoDizimo.PLENO
                    || nivel == NivelAcessoDizimo.SECRETARIA
                    || nivel == NivelAcessoDizimo.CONTABIL_CAEP;
        }

        public boolean podeVerAniversariantes() {
            return nivel == NivelAcessoDizimo.PLENO
                    || nivel == NivelAcessoDizimo.SECRETARIA
                    || nivel == NivelAcessoDizimo.PASTORAL_COMUNIDADE
                    || nivel == NivelAcessoDizimo.CLERO_CONSULTIVO;
        }

        public boolean podeExecutarSorteio() {
            return nivel == NivelAcessoDizimo.PLENO
                    || nivel == NivelAcessoDizimo.SECRETARIA
                    || (nivel == NivelAcessoDizimo.PASTORAL_COMUNIDADE && coordenadorPastoralDizimo);
        }

        public boolean permiteUnidade(UUID unidadeTerritorialId) {
            if (nivel == NivelAcessoDizimo.PLENO
                    || nivel == NivelAcessoDizimo.SECRETARIA
                    || nivel == NivelAcessoDizimo.CONTABIL_CAEP
                    || nivel == NivelAcessoDizimo.CLERO_CONSULTIVO) {
                return true;
            }
            return nivel == NivelAcessoDizimo.PASTORAL_COMUNIDADE
                    && unidadeTerritorialId != null
                    && unidadesEscopo.contains(unidadeTerritorialId);
        }
    }
}
