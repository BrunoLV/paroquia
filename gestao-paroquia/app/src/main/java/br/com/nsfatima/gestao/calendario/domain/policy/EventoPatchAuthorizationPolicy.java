package br.com.nsfatima.gestao.calendario.domain.policy;

import br.com.nsfatima.gestao.calendario.domain.exception.OperacaoProibidaException;
import br.com.nsfatima.gestao.iam.domain.model.PapelGlobal;
import br.com.nsfatima.gestao.organizacao.domain.model.PapelOrganizacional;
import br.com.nsfatima.gestao.organizacao.domain.model.TipoOrganizacao;

import java.util.Set;

/**
 * Política pura de autorização de criação, edição e patch de eventos, sem frameworks ou I/O.
 * Na governança canônica, somente o Pároco (ou Bispo Diocesano) cria eventos com efeito imediato,
 * libera conflitos de agenda e altera a organização responsável; coordenadores e secretarias
 * submetem solicitações sujeitas à homologação do Pároco.
 */
public final class EventoPatchAuthorizationPolicy {

    private static final Set<PapelGlobal> GLOBAL_ACTOR_ROLES = Set.of(
            PapelGlobal.PAROCO,
            PapelGlobal.BISPO_DIOCESANO,
            PapelGlobal.VIGARIO,
            PapelGlobal.DIACONO_PAROQUIAL,
            PapelGlobal.SECRETARIA_PAROQUIAL);

    private static final Set<PapelOrganizacional> ORG_EDITOR_ROLES = Set.of(
            PapelOrganizacional.COORDENADOR,
            PapelOrganizacional.SECRETARIO_CONSELHO,
            PapelOrganizacional.SECRETARIO_GRUPO);

    private static final Set<PapelOrganizacional> ORG_CREATOR_ROLES = Set.of(
            PapelOrganizacional.COORDENADOR,
            PapelOrganizacional.SECRETARIO_CONSELHO,
            PapelOrganizacional.SECRETARIO_GRUPO);

    /** Papéis organizacionais habilitados a criar eventos. */
    public Set<PapelOrganizacional> creatorRoles() {
        return ORG_CREATOR_ROLES;
    }

    /** Papéis organizacionais habilitados a editar eventos existentes. */
    public Set<PapelOrganizacional> editorRoles() {
        return ORG_EDITOR_ROLES;
    }

    /** {@code true} se o papel estiver habilitado a criar eventos. */
    public boolean isCreatorRole(String rawRole) {
        PapelGlobal papelGlobal = PapelGlobal.fromStoredValue(rawRole);
        if (papelGlobal != null && GLOBAL_ACTOR_ROLES.contains(papelGlobal)) {
            return true;
        }
        PapelOrganizacional papelOrg = PapelOrganizacional.fromStoredValue(rawRole);
        return papelOrg != null && ORG_CREATOR_ROLES.contains(papelOrg);
    }

    /** {@code true} se o papel estiver habilitado a editar eventos. */
    public boolean isEditorRole(String rawRole) {
        PapelGlobal papelGlobal = PapelGlobal.fromStoredValue(rawRole);
        if (papelGlobal != null && GLOBAL_ACTOR_ROLES.contains(papelGlobal)) {
            return true;
        }
        PapelOrganizacional papelOrg = PapelOrganizacional.fromStoredValue(rawRole);
        return papelOrg != null && ORG_EDITOR_ROLES.contains(papelOrg);
    }

    /** {@code true} se o papel for isento da restrição de escopo de organização/igreja. */
    public boolean isScopeExempt(String rawRole) {
        PapelGlobal papelGlobal = PapelGlobal.fromStoredValue(rawRole);
        if (papelGlobal == PapelGlobal.PAROCO
                || papelGlobal == PapelGlobal.BISPO_DIOCESANO
                || papelGlobal == PapelGlobal.VIGARIO
                || papelGlobal == PapelGlobal.SECRETARIA_PAROQUIAL) {
            return true;
        }
        PapelOrganizacional papelOrg = PapelOrganizacional.fromStoredValue(rawRole);
        return papelOrg == PapelOrganizacional.SECRETARIO_CONSELHO;
    }

    /** {@code true} se o papel possui prerrogativa de efetivar agendamento imediato por decisão pastoral. */
    public boolean isLiberacaoConflitoPermitida(String rawRole) {
        PapelGlobal papelGlobal = PapelGlobal.fromStoredValue(rawRole);
        return papelGlobal == PapelGlobal.PAROCO || papelGlobal == PapelGlobal.BISPO_DIOCESANO;
    }

    /**
     * Determina se a criação resultante deve ser aplicada imediatamente ou requer aprovação.
     *
     * @param rawRole papel global ou organizacional do ator
     * @param tipoOrganizacao tipo do grupo do ator
     * @return modo de criação resultante
     */
    public ModoRequisicaoCriacao resolveModoRequisicaoCriacao(String rawRole, TipoOrganizacao tipoOrganizacao) {
        PapelGlobal papelGlobal = PapelGlobal.fromStoredValue(rawRole);
        if (papelGlobal == PapelGlobal.PAROCO || papelGlobal == PapelGlobal.BISPO_DIOCESANO) {
            return ModoRequisicaoCriacao.IMEDIATO;
        }
        return ModoRequisicaoCriacao.REQUER_APROVACAO;
    }

    /**
     * Garante que o ator tem permissão para alterar a organização responsável por um evento.
     *
     * @throws OperacaoProibidaException se o ator não possuir alçada para alterar organização responsável
     */
    public void assertCanChangeResponsibleOrganization(String rawRole, TipoOrganizacao tipoOrganizacao) {
        PapelGlobal papelGlobal = PapelGlobal.fromStoredValue(rawRole);
        if (papelGlobal != PapelGlobal.PAROCO && papelGlobal != PapelGlobal.BISPO_DIOCESANO) {
            throw new OperacaoProibidaException(
                    "Apenas o Pároco pode alterar a organização responsável pelo evento");
        }
    }
}
