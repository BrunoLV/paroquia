package br.com.nsfatima.gestao.organizacao.domain.repository;

import br.com.nsfatima.gestao.organizacao.domain.model.UnidadeTerritorialComando;
import br.com.nsfatima.gestao.organizacao.domain.model.UnidadeTerritorialDados;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

/** Porta pura de operações sobre unidades territoriais para desacoplar o controller da entidade JPA. */
public interface UnidadeTerritorialOperacoesPort {

    List<UnidadeTerritorialDados> listar();

    Optional<UnidadeTerritorialDados> obterPorId(UUID id);

    UnidadeTerritorialDados criar(UnidadeTerritorialComando comando);

    UnidadeTerritorialDados atualizar(UUID id, UnidadeTerritorialComando comando);

    void excluir(UUID id);
}
