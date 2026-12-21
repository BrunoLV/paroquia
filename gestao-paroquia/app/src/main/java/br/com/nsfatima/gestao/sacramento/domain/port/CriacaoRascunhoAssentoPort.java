package br.com.nsfatima.gestao.sacramento.domain.port;

import java.time.LocalDateTime;
import java.util.UUID;

/**
 * Porta pura para criação assistida de rascunhos ({@code DRAFT}) de assentos sacramentais
 * canônicos (Batismo e Confirmação) originados em celebrações da catequese, sem jamais
 * lavrar/homologar automaticamente nem violar a fronteira de fé pública (Cân. 535).
 */
public interface CriacaoRascunhoAssentoPort {

    /** Sacramentos canônicos elegíveis à geração de rascunho a partir da catequese. */
    enum TipoAssentoCatequese {
        BATISMO,
        CONFIRMACAO
    }

    /** Comando imutável para geração de rascunho sacramental. */
    record CriarRascunhoAssentoComando(
            TipoAssentoCatequese tipo,
            UUID fielId,
            String nomeRecebedor,
            LocalDateTime dataCelebracao,
            String localCelebracao,
            String nomePadrinho,
            UUID ministroCelebranteClerigoId) {
    }

    /** Lavra um novo assento em status {@code DRAFT} no livro comum e retorna seu identificador. */
    UUID criarRascunho(CriarRascunhoAssentoComando comando);
}
