package br.com.nsfatima.gestao.catequese.domain.policy;

import br.com.nsfatima.gestao.catequese.domain.type.NivelAcessoCatequese;
import br.com.nsfatima.gestao.support.domain.security.AutoridadeNormalizer;
import java.util.Locale;
import java.util.Set;
import java.util.UUID;

/**
 * Policy stateless e zero-I/O de controle de acesso RBAC + ABAC do módulo Catequese (LGPD e CIC 1983):
 * <ul>
 *   <li>{@code ADMIN} técnico é estritamente bloqueado (403);</li>
 *   <li>{@code PAROCO}/{@code BISPO_DIOCESANO} possuem alçada plena (homologação, discernimento, exclusão);</li>
 *   <li>{@code COORDENADOR} da Pastoral da Catequese gerencia turmas, itinerários, inscrições e discernimento;</li>
 *   <li>{@code SECRETARIA_PAROQUIAL} gerencia cadastros, inscrições, agenda e geração de rascunhos em Sacramentos;</li>
 *   <li>{@code VIGARIO}/{@code DIACONO_PAROQUIAL} possuem consulta pastoral;</li>
 *   <li>Catequistas acessam apenas suas próprias turmas com DTO minimizado (sem CPF/endereço completo);</li>
 *   <li>{@code FIEL} acessa exclusivamente o próprio acompanhamento catequético.</li>
 * </ul>
 */
public final class PoliticaAcessoCatequese {

    public DecisaoAcesso resolver(EntradaAcesso entrada) {
        String papel = normalizarPapel(entrada.papel());
        if (papel.equals("ADMIN") || papel.endsWith("_ADMIN")) {
            return DecisaoAcesso.negado();
        }
        if (papel.equals("PAROCO") || papel.equals("BISPO_DIOCESANO")) {
            return new DecisaoAcesso(NivelAcessoCatequese.PLENO, Set.of());
        }
        if (papel.equals("SECRETARIA_PAROQUIAL")) {
            return new DecisaoAcesso(NivelAcessoCatequese.SECRETARIA, Set.of());
        }
        if (entrada.coordenadorCatequese()) {
            return new DecisaoAcesso(NivelAcessoCatequese.COORDENACAO_CATEQUESE, Set.of());
        }
        if (papel.equals("VIGARIO") || papel.equals("DIACONO_PAROQUIAL")) {
            return new DecisaoAcesso(NivelAcessoCatequese.CLERO_CONSULTIVO, Set.of());
        }
        if (!entrada.turmasDoCatequista().isEmpty()) {
            return new DecisaoAcesso(NivelAcessoCatequese.CATEQUISTA_TURMA, Set.copyOf(entrada.turmasDoCatequista()));
        }
        if (entrada.fielId() != null) {
            return new DecisaoAcesso(NivelAcessoCatequese.PROPRIO_FIEL, Set.of());
        }
        return DecisaoAcesso.negado();
    }

    private static String normalizarPapel(String bruto) {
        String semRole = AutoridadeNormalizer.semPrefixoRole(bruto);
        String normalizado = semRole == null ? "" : semRole.trim().toUpperCase(Locale.ROOT).replace('-', '_');
        if (normalizado.startsWith("GLOBAL_")) {
            return normalizado.substring("GLOBAL_".length());
        }
        return normalizado;
    }

    public record EntradaAcesso(
            String papel,
            UUID fielId,
            boolean coordenadorCatequese,
            Set<UUID> turmasDoCatequista) {

        public EntradaAcesso {
            turmasDoCatequista = turmasDoCatequista == null ? Set.of() : Set.copyOf(turmasDoCatequista);
        }
    }

    public record DecisaoAcesso(NivelAcessoCatequese nivel, Set<UUID> turmasDoCatequista) {

        public static DecisaoAcesso negado() {
            return new DecisaoAcesso(NivelAcessoCatequese.NEGADO, Set.of());
        }

        public boolean podeAcessarModulo() {
            return nivel != NivelAcessoCatequese.NEGADO;
        }

        public boolean podeGerenciarPlanos() {
            return nivel == NivelAcessoCatequese.PLENO || nivel == NivelAcessoCatequese.COORDENACAO_CATEQUESE;
        }

        public boolean podeHomologarPlano() {
            return nivel == NivelAcessoCatequese.PLENO;
        }

        public boolean podeGerenciarMinistros() {
            return nivel == NivelAcessoCatequese.PLENO || nivel == NivelAcessoCatequese.SECRETARIA;
        }

        public boolean podeGerenciarItinerarios() {
            return nivel == NivelAcessoCatequese.PLENO || nivel == NivelAcessoCatequese.COORDENACAO_CATEQUESE;
        }

        public boolean podeGerenciarTurmas() {
            return nivel == NivelAcessoCatequese.PLENO
                    || nivel == NivelAcessoCatequese.COORDENACAO_CATEQUESE
                    || nivel == NivelAcessoCatequese.SECRETARIA;
        }

        public boolean podeGerenciarInscricoes() {
            return podeGerenciarTurmas();
        }

        public boolean podeDecidirAdmissaoTardia() {
            return nivel == NivelAcessoCatequese.PLENO || nivel == NivelAcessoCatequese.COORDENACAO_CATEQUESE;
        }

        public boolean podeGerenciarAgendaEDiario(UUID turmaId) {
            return podeGerenciarTurmas()
                    || (nivel == NivelAcessoCatequese.CATEQUISTA_TURMA && turmasDoCatequista.contains(turmaId));
        }

        public boolean podeVisualizarTurma(UUID turmaId) {
            return nivel == NivelAcessoCatequese.PLENO
                    || nivel == NivelAcessoCatequese.COORDENACAO_CATEQUESE
                    || nivel == NivelAcessoCatequese.SECRETARIA
                    || nivel == NivelAcessoCatequese.CLERO_CONSULTIVO
                    || (nivel == NivelAcessoCatequese.CATEQUISTA_TURMA && turmasDoCatequista.contains(turmaId));
        }

        public boolean podeGerenciarCelebracoes() {
            return nivel == NivelAcessoCatequese.PLENO
                    || nivel == NivelAcessoCatequese.COORDENACAO_CATEQUESE
                    || nivel == NivelAcessoCatequese.SECRETARIA;
        }

        public boolean podeGerarRascunhosSacramentos() {
            return nivel == NivelAcessoCatequese.PLENO || nivel == NivelAcessoCatequese.SECRETARIA;
        }

        public boolean podeVerDadosSensivelResponsavel() {
            return nivel == NivelAcessoCatequese.PLENO || nivel == NivelAcessoCatequese.SECRETARIA;
        }

        public boolean podeListarVisaoGeral() {
            return nivel != NivelAcessoCatequese.NEGADO && nivel != NivelAcessoCatequese.PROPRIO_FIEL;
        }

        public boolean podeVerRelatorioGerencial() {
            return nivel == NivelAcessoCatequese.PLENO
                    || nivel == NivelAcessoCatequese.COORDENACAO_CATEQUESE
                    || nivel == NivelAcessoCatequese.SECRETARIA;
        }
    }
}
