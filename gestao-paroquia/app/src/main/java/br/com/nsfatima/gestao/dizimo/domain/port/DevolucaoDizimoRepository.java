package br.com.nsfatima.gestao.dizimo.domain.port;

import br.com.nsfatima.gestao.dizimo.domain.model.DevolucaoDizimo;
import br.com.nsfatima.gestao.dizimo.domain.model.DevolucaoDizimoId;
import br.com.nsfatima.gestao.dizimo.domain.model.DizimistaId;
import java.time.YearMonth;
import java.util.List;
import java.util.Optional;

/** Porta de persistência pura da raiz {@link DevolucaoDizimo}. */
public interface DevolucaoDizimoRepository {

    DevolucaoDizimo salvar(DevolucaoDizimo devolucao);

    Optional<DevolucaoDizimo> buscarPorId(DevolucaoDizimoId id);

    List<DevolucaoDizimo> listarPorDizimista(DizimistaId dizimistaId);

    List<DevolucaoDizimo> listarPorCompetenciaEntre(YearMonth inicio, YearMonth fim);

    List<DevolucaoDizimo> listarPorCompetencia(YearMonth competencia);

    long contarNoAno(int ano);
}
