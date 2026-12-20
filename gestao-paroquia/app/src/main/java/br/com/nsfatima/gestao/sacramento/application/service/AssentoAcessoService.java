package br.com.nsfatima.gestao.sacramento.application.service;

import br.com.nsfatima.gestao.calendario.domain.exception.OperacaoProibidaException;
import br.com.nsfatima.gestao.support.domain.security.AtorContexto;
import br.com.nsfatima.gestao.sacramento.domain.exception.AssentoNaoEncontradoException;
import br.com.nsfatima.gestao.sacramento.domain.model.AssentoSacramental;
import br.com.nsfatima.gestao.sacramento.domain.model.AssentoSacramentalId;
import br.com.nsfatima.gestao.sacramento.domain.model.OperacaoSacramental;
import br.com.nsfatima.gestao.sacramento.domain.model.TipoSacramento;
import br.com.nsfatima.gestao.sacramento.domain.model.Visibilidade;
import br.com.nsfatima.gestao.sacramento.domain.policy.AlcadaSacramentalPolicy;
import br.com.nsfatima.gestao.sacramento.domain.repository.AssentoSacramentalRepository;
import org.springframework.stereotype.Service;

import java.util.UUID;

/**
 * Carrega assentos aplicando a matriz de alçadas. Assento de livro reservado ou do livro de
 * ordenações da Cúria inacessível ao ator responde como inexistente, preservando o sigilo.
 */
@Service
public class AssentoAcessoService {

    private final AssentoSacramentalRepository repository;
    private final AlcadaSacramentalPolicy alcada;

    public AssentoAcessoService(AssentoSacramentalRepository repository, AlcadaSacramentalPolicy alcada) {
        this.repository = repository;
        this.alcada = alcada;
    }

    public AssentoSacramental carregar(UUID id, AtorContexto ator, OperacaoSacramental operacao) {
        AssentoSacramental assento = repository.findById(new AssentoSacramentalId(id))
                .filter(a -> visivelParaAtor(a, ator))
                .orElseThrow(() -> new AssentoNaoEncontradoException("Assento sacramental não encontrado."));
        exigir(ator, operacao, assento.getTipo(), assento.getVisibilidade());
        return assento;
    }

    public void exigir(AtorContexto ator, OperacaoSacramental operacao,
                       TipoSacramento tipo, Visibilidade visibilidade) {
        if (!alcada.permitida(ator.role(), operacao, tipo, visibilidade)) {
            throw new OperacaoProibidaException("Perfil sem alçada para a operação sacramental " + operacao + ".");
        }
    }

    public void exigir(AtorContexto ator, OperacaoSacramental operacao, Visibilidade visibilidade) {
        exigir(ator, operacao, TipoSacramento.BATISMO, visibilidade);
    }

    /** Indica se o ator aprova vínculos diretamente no assento do tipo/visibilidade informados. */
    public boolean podeAprovarVinculo(AtorContexto ator, TipoSacramento tipo, Visibilidade visibilidade) {
        return alcada.permitida(ator.role(), OperacaoSacramental.APROVAR_VINCULO, tipo, visibilidade);
    }

    public boolean podeAprovarVinculo(AtorContexto ator, Visibilidade visibilidade) {
        return podeAprovarVinculo(ator, TipoSacramento.BATISMO, visibilidade);
    }

    public boolean incluirReservados(AtorContexto ator) {
        return alcada.acessaLivroReservado(ator.role());
    }

    public boolean incluirOrdem(AtorContexto ator) {
        return alcada.acessaLivroOrdem(ator.role());
    }

    public boolean visivelParaAtor(AssentoSacramental assento, AtorContexto ator) {
        if (assento.getVisibilidade() == Visibilidade.RESERVADO && !alcada.acessaLivroReservado(ator.role())) {
            return false;
        }
        if (assento.getTipo() == TipoSacramento.ORDEM && !alcada.acessaLivroOrdem(ator.role())) {
            return false;
        }
        return true;
    }
}
