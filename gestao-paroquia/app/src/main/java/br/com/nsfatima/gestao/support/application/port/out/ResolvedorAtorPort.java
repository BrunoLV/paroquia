package br.com.nsfatima.gestao.support.application.port.out;

import br.com.nsfatima.gestao.support.domain.security.AtorContexto;

/**
 * Porta compartilhada para resolução do contexto do ator autenticado corrente.
 * Permite que todos os bounded contexts dependam do Shared Kernel ({@code support}) sem acoplar-se
 * à infraestrutura de segurança de {@code calendario}.
 */
public interface ResolvedorAtorPort {

    /**
     * Resolve o contexto do ator autenticado atual, falhando quando não há autenticação válida.
     *
     * @return o contexto do ator resolvido
     */
    AtorContexto resolverObrigatorio();
}
