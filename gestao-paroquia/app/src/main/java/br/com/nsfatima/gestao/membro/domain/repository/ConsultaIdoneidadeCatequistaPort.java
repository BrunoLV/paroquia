package br.com.nsfatima.gestao.membro.domain.repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

/**
 * Porta pura de consulta de vínculo e idoneidade pastoral para qualificação de catequistas
 * (Diretório para a Catequese CNBB / Vaticano e proteção de menores).
 */
public interface ConsultaIdoneidadeCatequistaPort {

    /**
     * Snapshot mínimo de vínculo ativo de um fiel na Pastoral da Catequese, sem documentos pessoais (LGPD).
     */
    record IdoneidadeCatequistaSnapshot(
            UUID fielId,
            UUID organizacaoId,
            String papel,
            LocalDate formacaoConcluidaEm,
            LocalDate termoProtecaoMenoresEm,
            LocalDate termoProtecaoMenoresValidoAte) {

        /** Indica se o termo de proteção de menores e vulneráveis está vigente na data informada. */
        public boolean termoVigenteEm(LocalDate data) {
            return termoProtecaoMenoresEm != null
                    && (termoProtecaoMenoresValidoAte == null || !termoProtecaoMenoresValidoAte.isBefore(data));
        }
    }

    /**
     * Busca vínculo ativo do fiel na organização da Pastoral da Catequese informada; quando
     * {@code organizacaoId} é nulo, verifica se existe algum vínculo pastoral ativo do fiel.
     */
    Optional<IdoneidadeCatequistaSnapshot> buscarVinculoAtivo(UUID fielId, UUID organizacaoId);

    /**
     * Lista todos os vínculos ativos pertencentes à organização informada (ex.: Pastoral da Catequese).
     */
    List<IdoneidadeCatequistaSnapshot> listarVinculosAtivosDaOrganizacao(UUID organizacaoId);
}
