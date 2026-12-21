package br.com.nsfatima.gestao.fiel.domain.repository;

import br.com.nsfatima.gestao.fiel.domain.model.SacramentoDeclarado;
import java.util.Set;
import java.util.UUID;

/** Porta pura (implementada pelo módulo sacramento) dos sacramentos já comprovados por assento selado. */
public interface ComprovacaoSacramentalFielPort {

    Set<SacramentoDeclarado> comprovados(UUID fielId);
}
