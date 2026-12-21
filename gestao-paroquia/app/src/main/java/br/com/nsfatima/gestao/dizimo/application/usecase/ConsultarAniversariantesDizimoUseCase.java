package br.com.nsfatima.gestao.dizimo.application.usecase;

import br.com.nsfatima.gestao.dizimo.application.dto.DizimoModelos.AniversarianteDTO;
import br.com.nsfatima.gestao.dizimo.application.service.ResolvedorAcessoDizimoService;
import br.com.nsfatima.gestao.dizimo.application.service.ResolvedorAcessoDizimoService.ContextoAcessoDizimo;
import br.com.nsfatima.gestao.dizimo.domain.exception.AcessoDizimoNegadoException;
import br.com.nsfatima.gestao.dizimo.domain.exception.DizimoDomainException;
import br.com.nsfatima.gestao.dizimo.domain.model.Dizimista;
import br.com.nsfatima.gestao.dizimo.domain.port.DizimistaRepository;
import br.com.nsfatima.gestao.dizimo.domain.type.StatusDizimista;
import br.com.nsfatima.gestao.fiel.domain.model.FielResumo;
import br.com.nsfatima.gestao.fiel.domain.repository.ConsultaFielResumoPort;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Lista litúrgica de dizimistas aniversariantes do mês (natalício e de matrimônio) para as
 * intenções da Missa. Respeita o duplo opt-in LGPD ({@code autorizarIntencaoAniversario} +
 * {@code Fiel.permitirDivulgacaoAniversario}) e nunca expõe ano, idade, CPF ou valores (Cân. 848/1264).
 */
@Service
public class ConsultarAniversariantesDizimoUseCase {

    private final DizimistaRepository dizimistaRepository;
    private final ConsultaFielResumoPort consultaFiel;
    private final ResolvedorAcessoDizimoService acessoService;

    public ConsultarAniversariantesDizimoUseCase(
            DizimistaRepository dizimistaRepository,
            ConsultaFielResumoPort consultaFiel,
            ResolvedorAcessoDizimoService acessoService) {
        this.dizimistaRepository = dizimistaRepository;
        this.consultaFiel = consultaFiel;
        this.acessoService = acessoService;
    }

    @Transactional(readOnly = true)
    public List<AniversarianteDTO> listarPorMes(int mes, UUID unidadeId) {
        if (mes < 1 || mes > 12) {
            throw new DizimoDomainException("O mês deve estar entre 1 e 12.");
        }
        ContextoAcessoDizimo ctx = acessoService.resolverObrigatorio();
        if (!ctx.decisao().podeVerAniversariantes()) {
            throw new AcessoDizimoNegadoException("Acesso negado à lista de aniversariantes do dízimo.");
        }
        List<Dizimista> autorizados = dizimistaRepository.listarPorStatus(StatusDizimista.ATIVO).stream()
                .filter(Dizimista::isAutorizarIntencaoAniversario)
                .filter(d -> ctx.decisao().permiteUnidade(d.getUnidadeTerritorialId()))
                .filter(d -> unidadeId == null || unidadeId.equals(d.getUnidadeTerritorialId()))
                .toList();

        Map<UUID, FielResumo> fieis = consultaFiel.buscarPorIds(
                autorizados.stream().map(Dizimista::getFielId).toList());
        Map<UUID, String> unidades = acessoService.mapaNomesUnidades();
        List<AniversarianteDTO> resultado = new ArrayList<>();

        for (Dizimista d : autorizados) {
            adicionarSeAniversarianteNoMes(d, fieis.get(d.getFielId()), unidades, mes, resultado);
        }
        resultado.sort(Comparator.comparingInt(AniversarianteDTO::dia)
                .thenComparing(AniversarianteDTO::nomeExibicao));
        return resultado;
    }

    private void adicionarSeAniversarianteNoMes(
            Dizimista d,
            FielResumo fiel,
            Map<UUID, String> unidades,
            int mes,
            List<AniversarianteDTO> destino) {
        if (fiel == null || !fiel.permitirDivulgacaoAniversario()) {
            return;
        }
        String nome = d.nomeExibicaoLiturgica(fiel.nome());
        String unidadeNome = unidades.getOrDefault(d.getUnidadeTerritorialId(), "Comunidade");

        if (fiel.dataNascimento() != null && fiel.dataNascimento().getMonthValue() == mes) {
            destino.add(new AniversarianteDTO(
                    d.getId().value(), nome, fiel.dataNascimento().getDayOfMonth(), mes,
                    "NATALICIO", d.getUnidadeTerritorialId(), unidadeNome));
        }
        if (d.getDataAniversarioMatrimonio() != null && d.getDataAniversarioMatrimonio().getMonthValue() == mes) {
            destino.add(new AniversarianteDTO(
                    d.getId().value(), nome, d.getDataAniversarioMatrimonio().getDayOfMonth(), mes,
                    "MATRIMONIO", d.getUnidadeTerritorialId(), unidadeNome));
        }
    }
}
