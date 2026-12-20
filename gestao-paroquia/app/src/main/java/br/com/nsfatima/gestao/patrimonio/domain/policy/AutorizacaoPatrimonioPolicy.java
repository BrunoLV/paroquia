package br.com.nsfatima.gestao.patrimonio.domain.policy;

import br.com.nsfatima.gestao.iam.domain.model.PapelGlobal;
import br.com.nsfatima.gestao.organizacao.domain.model.PapelOrganizacional;
import br.com.nsfatima.gestao.patrimonio.domain.exception.OperacaoPatrimonioProibidaException;

import java.util.Objects;
import java.util.Set;
import java.util.UUID;

/**
 * Política pura de autorização de patrimônio conforme alçadas canônicas (Cân. 537).
 * Pároco, Bispo Diocesano, Secretaria Paroquial e Membros do Conselho Econômico (CAE) possuem visão global;
 * Coordenadores atuam apenas no escopo da sua unidade territorial.
 */
public final class AutorizacaoPatrimonioPolicy {

    private static final Set<PapelGlobal> GLOBAL_EDITOR_ROLES = Set.of(
            PapelGlobal.PAROCO,
            PapelGlobal.BISPO_DIOCESANO,
            PapelGlobal.SECRETARIA_PAROQUIAL);

    private static final Set<PapelOrganizacional> ORG_EDITOR_ROLES = Set.of(
            PapelOrganizacional.MEMBRO_CONSELHO_ECONOMICO,
            PapelOrganizacional.COORDENADOR);

    /** Identifica se o papel possui visão global sobre ativos patrimoniais. */
    public boolean isAtorDeAltoNivel(String rawRole) {
        if (rawRole == null || rawRole.isBlank()) {
            return false;
        }
        PapelGlobal papelGlobal = PapelGlobal.fromStoredValue(rawRole);
        if (papelGlobal == PapelGlobal.PAROCO
                || papelGlobal == PapelGlobal.BISPO_DIOCESANO
                || papelGlobal == PapelGlobal.SECRETARIA_PAROQUIAL) {
            return true;
        }
        PapelOrganizacional papelOrg = PapelOrganizacional.fromStoredValue(rawRole);
        return papelOrg == PapelOrganizacional.MEMBRO_CONSELHO_ECONOMICO;
    }

    /** Garante alçada para gerir ativos patrimoniais da unidade territorial informada. */
    public void assertPodeGerirPatrimonio(String rawRole, UUID atorOrganizacaoId, UUID organizacaoId) {
        if (!isEditorRole(rawRole)) {
            throw new OperacaoPatrimonioProibidaException("Usuário não tem permissão para gerir ativos patrimoniais");
        }

        if (!isAtorDeAltoNivel(rawRole)
                && atorOrganizacaoId != null
                && !Objects.equals(atorOrganizacaoId, organizacaoId)) {
            throw new OperacaoPatrimonioProibidaException("Usuário não pode gerir ativos de outra unidade territorial");
        }
    }

    /** Garante que apenas Pároco ou Bispo Diocesano desincorporem bens patrimoniais (Cânn. 532 e 1291–1295). */
    public void assertPodeDesincorporarPatrimonio(String rawRole) {
        PapelGlobal papelGlobal = PapelGlobal.fromStoredValue(rawRole);
        if (papelGlobal != PapelGlobal.PAROCO && papelGlobal != PapelGlobal.BISPO_DIOCESANO) {
            throw new OperacaoPatrimonioProibidaException(
                    "Desincorporação de bens patrimoniais é privativa do Pároco ou do Bispo Diocesano"
                            + " (Cânn. 532 e 1291–1295).");
        }
    }

    private boolean isEditorRole(String rawRole) {
        PapelGlobal papelGlobal = PapelGlobal.fromStoredValue(rawRole);
        if (papelGlobal != null && GLOBAL_EDITOR_ROLES.contains(papelGlobal)) {
            return true;
        }
        PapelOrganizacional papelOrg = PapelOrganizacional.fromStoredValue(rawRole);
        return papelOrg != null && ORG_EDITOR_ROLES.contains(papelOrg);
    }
}
