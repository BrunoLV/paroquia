package br.com.nsfatima.gestao.catequese.domain.model;

import br.com.nsfatima.gestao.catequese.domain.exception.CatequeseDomainException;
import br.com.nsfatima.gestao.catequese.domain.type.ModalidadeCatequese;
import br.com.nsfatima.gestao.catequese.domain.type.ModeloItinerario;
import br.com.nsfatima.gestao.catequese.domain.type.TarefaCatequese;
import br.com.nsfatima.gestao.catequese.domain.type.TempoCatecumenal;
import br.com.nsfatima.gestao.catequese.domain.type.TipoMaterialDidatico;
import java.util.List;
import java.util.UUID;

/**
 * Catálogo flexível de itinerário catequético (IVC/RICA ou planejamento próprio),
 * composto por etapas, conteúdos de encontro e materiais impressos/subsídios.
 */
public record ItinerarioCatequetico(
        UUID id,
        String codigo,
        String nome,
        ModalidadeCatequese modalidade,
        ModeloItinerario modeloItinerario,
        String descricao,
        boolean ativo,
        List<EtapaItinerario> etapas,
        List<MaterialDidaticoItinerario> materiais) {

    public ItinerarioCatequetico {
        if (id == null) {
            throw new CatequeseDomainException("ID do itinerário é obrigatório.");
        }
        if (codigo == null || codigo.isBlank()) {
            throw new CatequeseDomainException("Código do itinerário é obrigatório.");
        }
        if (nome == null || nome.isBlank()) {
            throw new CatequeseDomainException("Nome do itinerário é obrigatório.");
        }
        if (modalidade == null) {
            throw new CatequeseDomainException("Modalidade do itinerário é obrigatória.");
        }
        if (modeloItinerario == null) {
            throw new CatequeseDomainException("Modelo do itinerário é obrigatório.");
        }
        codigo = codigo.trim();
        nome = nome.trim();
        etapas = etapas == null ? List.of() : List.copyOf(etapas);
        materiais = materiais == null ? List.of() : List.copyOf(materiais);
    }

    /** Etapa ou ciclo interno de um itinerário catequético. */
    public record EtapaItinerario(
            UUID id,
            UUID itinerarioId,
            int ordem,
            String nome,
            TempoCatecumenal tempoCatecumenal,
            String sacramentosAlvo,
            String descricao,
            List<EncontroConteudo> conteudos) {

        public EtapaItinerario {
            if (nome == null || nome.isBlank()) {
                throw new CatequeseDomainException("Nome da etapa é obrigatório.");
            }
            if (ordem < 1) {
                throw new CatequeseDomainException("Ordem da etapa deve ser maior que zero.");
            }
            nome = nome.trim();
            conteudos = conteudos == null ? List.of() : List.copyOf(conteudos);
        }
    }

    /** Conteúdo temático planejado (guia flexível) dentro de uma etapa. */
    public record EncontroConteudo(
            UUID id,
            UUID etapaId,
            int ordem,
            String tema,
            TempoCatecumenal tempoCatecumenal,
            TarefaCatequese tarefaCatequese,
            String referenciaBiblica,
            String objetivoPastoral,
            String atividadeFamilia,
            String ritoSugerido) {

        public EncontroConteudo {
            if (tema == null || tema.isBlank()) {
                throw new CatequeseDomainException("Tema do encontro é obrigatório.");
            }
            if (ordem < 1) {
                throw new CatequeseDomainException("Ordem do encontro deve ser maior que zero.");
            }
            tema = tema.trim();
        }
    }

    /** Material impresso ou subsídio adotado no itinerário (ex.: "Confirmados na Fé" — Editora Paulus). */
    public record MaterialDidaticoItinerario(
            UUID id,
            UUID itinerarioId,
            UUID etapaId,
            String titulo,
            String editora,
            String autorOrganizador,
            String edicaoIsbn,
            TipoMaterialDidatico tipoMaterial,
            String observacao) {

        public MaterialDidaticoItinerario {
            if (titulo == null || titulo.isBlank()) {
                throw new CatequeseDomainException("Título do material didático é obrigatório.");
            }
            if (tipoMaterial == null) {
                throw new CatequeseDomainException("Tipo do material didático é obrigatório.");
            }
            titulo = titulo.trim();
        }
    }
}
