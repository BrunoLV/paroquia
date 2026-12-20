package br.com.nsfatima.gestao.projeto.domain.repository;

import java.util.List;

/** Porta pura de leitura das solicitações de aprovação de projetos. */
public interface ConsultaSolicitacaoProjetoPort {

    List<SolicitacaoProjetoResumo> listar(String status);
}
