package br.com.nsfatima.gestao.membro.domain.repository;

import java.util.UUID;

/** Porta pura de consulta de vínculo ativo de um fiel em uma organização. */
public interface ConsultaVinculoMembroPort {

    boolean pertenceAoGrupoAtivo(UUID fielId, UUID organizacaoId);
}
