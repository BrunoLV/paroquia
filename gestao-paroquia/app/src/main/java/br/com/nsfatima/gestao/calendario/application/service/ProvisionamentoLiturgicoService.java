package br.com.nsfatima.gestao.calendario.application.service;

import br.com.nsfatima.gestao.calendario.domain.exception.OperacaoProibidaException;
import br.com.nsfatima.gestao.calendario.domain.exception.RegraEclesialImutavelException;
import br.com.nsfatima.gestao.calendario.domain.model.SaidaLiturgica;
import br.com.nsfatima.gestao.calendario.domain.type.CategoriaEvento;
import br.com.nsfatima.gestao.calendario.domain.model.MarcoLiturgico;
import br.com.nsfatima.gestao.calendario.domain.model.TipoCicloLiturgico;
import br.com.nsfatima.gestao.calendario.domain.policy.PrecedenciaLiturgicaPolicy;
import br.com.nsfatima.gestao.calendario.domain.type.EventoStatusInput;
import br.com.nsfatima.gestao.calendario.infrastructure.persistence.entity.AnoLiturgicoEntity;
import br.com.nsfatima.gestao.calendario.infrastructure.persistence.entity.CicloLiturgicoEntity;
import br.com.nsfatima.gestao.calendario.infrastructure.persistence.entity.EventoEntity;
import br.com.nsfatima.gestao.calendario.infrastructure.persistence.entity.SolenidadeLiturgicaEntity;
import br.com.nsfatima.gestao.calendario.infrastructure.persistence.repository.AnoLiturgicoRepository;
import br.com.nsfatima.gestao.calendario.infrastructure.persistence.repository.CicloLiturgicoRepository;
import br.com.nsfatima.gestao.calendario.infrastructure.persistence.repository.EventoJpaRepository;
import br.com.nsfatima.gestao.calendario.infrastructure.persistence.repository.SolenidadeLiturgicaJpaRepository;
import br.com.nsfatima.gestao.organizacao.domain.model.TipoUnidadeTerritorial;
import br.com.nsfatima.gestao.organizacao.infrastructure.persistence.entity.UnidadeTerritorialEntity;
import br.com.nsfatima.gestao.organizacao.infrastructure.persistence.repository.UnidadeTerritorialJpaRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
public class ProvisionamentoLiturgicoService {

    private static final String COR_BRANCO = "BRANCO";
    private static final String MARCO_QUINTA_SANTA = "QUINTA_SANTA";
    private static final String MARCO_PASCOA = "PASCOA";

    private final AnoLiturgicoRepository anoLiturgicoRepository;
    private final CicloLiturgicoRepository cicloLiturgicoRepository;
    private final MotorLiturgico motorLiturgico;
    private final EventoJpaRepository eventoJpaRepository;
    private final UnidadeTerritorialJpaRepository unidadeTerritorialJpaRepository;
    private final SolenidadeLiturgicaJpaRepository solenidadeLiturgicaJpaRepository;

    public ProvisionamentoLiturgicoService(AnoLiturgicoRepository anoLiturgicoRepository,
                                        CicloLiturgicoRepository cicloLiturgicoRepository,
                                        MotorLiturgico motorLiturgico,
                                        EventoJpaRepository eventoJpaRepository,
                                        UnidadeTerritorialJpaRepository unidadeTerritorialJpaRepository,
                                        SolenidadeLiturgicaJpaRepository solenidadeLiturgicaJpaRepository) {
        this.anoLiturgicoRepository = anoLiturgicoRepository;
        this.cicloLiturgicoRepository = cicloLiturgicoRepository;
        this.motorLiturgico = motorLiturgico;
        this.eventoJpaRepository = eventoJpaRepository;
        this.unidadeTerritorialJpaRepository = unidadeTerritorialJpaRepository;
        this.solenidadeLiturgicaJpaRepository = solenidadeLiturgicaJpaRepository;
    }

    /**
     * Garante que o Ano Litúrgico, seus Ciclos e Eventos de Solenidades existam no banco de dados.
     */
    @Transactional
    public AnoLiturgicoEntity ensureAnoLiturgicoEExiste(int targetYear) {
        return anoLiturgicoRepository.findById(targetYear)
                .orElseGet(() -> provisionNewLiturgicalYear(targetYear));
    }

    /**
     * Resolve o Ano Litúrgico para uma data em UTC e garante o seu provisionamento automático.
     */
    @Transactional
    public AnoLiturgicoEntity resolveAndEnsure(Instant targetDate) {
        int anoRef = motorLiturgico.resolveAnoLiturgico(targetDate);
        return ensureAnoLiturgicoEExiste(anoRef);
    }

    /**
     * Executa a rotina de provisionamento automático do Ano Litúrgico a partir das Solenidades cadastradas
     * no banco de dados (`SolenidadeLiturgicaEntity`), persistem o Ano Litúrgico, os Ciclos Litúrgicos e os
     * Eventos do tipo SOLENIDADE/LITURGICO na Matriz e Comunidades na base de dados.
     */
    private AnoLiturgicoEntity provisionNewLiturgicalYear(int year) {
        List<SolenidadeLiturgicaEntity> solenidadesDoBanco = solenidadeLiturgicaJpaRepository.findByAtivoTrue();

        SaidaLiturgica output = motorLiturgico.calcularAnoLiturgico(year, solenidadesDoBanco);

        Instant inicioAdvento = output.dataInicio().atStartOfDay(ZoneOffset.UTC).toInstant();
        Instant fimAnoLiturgico = output.dataFim().atTime(23, 59, 59).atZone(ZoneOffset.UTC).toInstant();

        AnoLiturgicoEntity anoEntity = new AnoLiturgicoEntity(
                year, output.cicloLetra(), inicioAdvento, fimAnoLiturgico, Instant.now());
        AnoLiturgicoEntity savedAno = anoLiturgicoRepository.save(anoEntity);

        List<CicloLiturgicoEntity> ciclos = new ArrayList<>();
        Map<String, MarcoLiturgico> marcos = output.marcosCalculados();

        LocalDate batismoSenhor = motorLiturgico.calcularBatismoDoSenhor(year);
        LocalDate adventoInicio = output.dataInicio();
        LocalDate cinzasData = marcos.containsKey("QUARTA_CINZAS")
                ? marcos.get("QUARTA_CINZAS").data() : motorLiturgico.calcularQuartaDeCinzas(year);
        LocalDate quintaSantaData = marcos.containsKey(MARCO_QUINTA_SANTA)
                ? marcos.get(MARCO_QUINTA_SANTA).data() : motorLiturgico.calcularQuintaSanta(year);
        LocalDate pascoaData = marcos.containsKey(MARCO_PASCOA)
                ? marcos.get(MARCO_PASCOA).data() : motorLiturgico.calcularPascoa(year);
        LocalDate pentecostesData = marcos.containsKey("PENTECOSTES")
                ? marcos.get("PENTECOSTES").data() : motorLiturgico.calcularPentecostes(year);

        // 1. Advento (1º Domingo do Advento até 24/12 — GNLYC n. 39)
        ciclos.add(createCiclo("Advento " + year, TipoCicloLiturgico.ADVENTO, "ROXO",
                adventoInicio.getMonthValue(), adventoInicio.getDayOfMonth(), 12, 24, 1.8,
                "Tempo de preparação e expectativa do nascimento de Cristo", year));

        // 2. Natal (25/12 até o Batismo do Senhor — GNLYC n. 33)
        ciclos.add(createCiclo("Tempo do Natal " + year, TipoCicloLiturgico.NATAL, COR_BRANCO,
                12, 25, batismoSenhor.getMonthValue(), batismoSenhor.getDayOfMonth(), 2.0,
                "Celebração do Nascimento do Senhor até o Batismo do Senhor", year));

        // 3. Tempo Comum — Parte I (dia seguinte ao Batismo do Senhor até a véspera de Cinzas — GNLYC n. 44)
        LocalDate inicioComumI = batismoSenhor.plusDays(1);
        LocalDate fimComumI = cinzasData.minusDays(1);
        if (!inicioComumI.isAfter(fimComumI)) {
            ciclos.add(createCiclo("Tempo Comum (Parte I) " + year, TipoCicloLiturgico.TEMPO_COMUM, "VERDE",
                    inicioComumI.getMonthValue(), inicioComumI.getDayOfMonth(),
                    fimComumI.getMonthValue(), fimComumI.getDayOfMonth(), 1.0,
                    "Primeira parte do Tempo Comum até a véspera da Quarta-feira de Cinzas", year));
        }

        // 4. Quaresma (Quarta-feira de Cinzas até a Quinta-feira Santa — GNLYC n. 28)
        ciclos.add(createCiclo("Quaresma " + year, TipoCicloLiturgico.QUARESMA, "ROXO",
                cinzasData.getMonthValue(), cinzasData.getDayOfMonth(),
                quintaSantaData.getMonthValue(), quintaSantaData.getDayOfMonth(), 2.2,
                "Tempo de penitência, conversão e oração até a Missa da Ceia do Senhor", year));

        // 5. Tríduo Pascal (Quinta-feira Santa ao Domingo de Páscoa — GNLYC n. 18)
        ciclos.add(createCiclo("Tríduo Pascal " + year, TipoCicloLiturgico.TRIDUO_PASCAL, COR_BRANCO,
                quintaSantaData.getMonthValue(), quintaSantaData.getDayOfMonth(),
                pascoaData.getMonthValue(), pascoaData.getDayOfMonth(), 3.0,
                "Tríduo Pascal da Paixão, Morte e Ressurreição do Senhor", year));

        // 6. Tempo Pascal (Domingo de Páscoa a Pentecostes — GNLYC n. 22)
        ciclos.add(createCiclo("Tempo Pascal " + year, TipoCicloLiturgico.PASCOA, COR_BRANCO,
                pascoaData.getMonthValue(), pascoaData.getDayOfMonth(),
                pentecostesData.getMonthValue(), pentecostesData.getDayOfMonth(), 2.5,
                "Cinquenta dias de alegria da Ressurreição até Pentecostes", year));

        // 7. Tempo Comum — Parte II (após Pentecostes até o fim do Ano Litúrgico — GNLYC n. 44)
        LocalDate inicioComumII = pentecostesData.plusDays(1);
        LocalDate fimAno = output.dataFim();
        ciclos.add(createCiclo("Tempo Comum (Parte II) " + year, TipoCicloLiturgico.TEMPO_COMUM, "VERDE",
                inicioComumII.getMonthValue(), inicioComumII.getDayOfMonth(),
                fimAno.getMonthValue(), fimAno.getDayOfMonth(), 1.0,
                "Segunda parte do Tempo Comum até a véspera do 1º Domingo do Advento", year));

        cicloLiturgicoRepository.saveAll(ciclos);

        // Provisionar os Eventos de Solenidades/Marcos Litúrgicos na Matriz e Comunidades
        provisionSolemnityEvents(year, output.marcosCalculados());

        return savedAno;
    }

    /**
     * Cria e persiste os registros de Eventos (categoria LITURGICO / SOLENIDADE) na tabela `eventos`
     * para a Matriz e todas as Comunidades da Paróquia.
     */
    private void provisionSolemnityEvents(int year, Map<String, MarcoLiturgico> marcos) {
        List<UnidadeTerritorialEntity> igrejasAlvo = unidadeTerritorialJpaRepository.findAll().stream()
                .filter(UnidadeTerritorialEntity::isAtivo)
                .filter(o -> o.getTipo() == TipoUnidadeTerritorial.MATRIZ
                        || o.getTipo() == TipoUnidadeTerritorial.COMUNIDADE)
                .toList();

        if (igrejasAlvo.isEmpty()) {
            UnidadeTerritorialEntity matrizPadrao = new UnidadeTerritorialEntity();
            matrizPadrao.setId(UUID.fromString("00000000-0000-0000-0000-000000000001"));
            igrejasAlvo = List.of(matrizPadrao);
        }

        List<EventoEntity> eventosParaSalvar = new ArrayList<>();

        for (UnidadeTerritorialEntity igreja : igrejasAlvo) {
            for (MarcoLiturgico marco : marcos.values()) {
                EventoEntity evento = new EventoEntity();
                evento.setId(UUID.randomUUID());
                evento.setTitulo(marco.nome());
                evento.setDescricao(
                "Solenidade / Marco Litúrgico provisionado automaticamente"
                        + " a partir do banco de dados (" + marco.chave() + ")");
                evento.setOrganizacaoResponsavelId(igreja.getId());
                evento.setCategoria(CategoriaEvento.LITURGICO);
                evento.setStatus(EventoStatusInput.CONFIRMADO.name());

                int prioridade = 2;
                if ("QUINTA_SANTA".equals(marco.chave()) || "SEXTA_SANTA".equals(marco.chave())
                        || "SABADO_SANTO".equals(marco.chave()) || "PASCOA".equals(marco.chave())) {
                    prioridade = 1;
                }
                evento.setNivelPrioridade(prioridade);
                evento.setAnoLiturgicoRef(year);
                evento.setInicioUtc(marco.data().atStartOfDay(ZoneOffset.UTC).toInstant());
                evento.setFimUtc(marco.data().atTime(23, 59, 59).atZone(ZoneOffset.UTC).toInstant());
                evento.setIgrejaVinculoId(igreja.getId());

                eventosParaSalvar.add(evento);
            }
        }

        eventoJpaRepository.saveAll(eventosParaSalvar);
    }

    private CicloLiturgicoEntity createCiclo(String nome, TipoCicloLiturgico tipo, String cor,
                                            int mesInicio, int diaInicio, int mesFim, int diaFim,
                                            double fator, String desc, int anoRef) {
        CicloLiturgicoEntity c = new CicloLiturgicoEntity();
        c.setId(UUID.randomUUID());
        c.setNome(nome);
        c.setTipoCiclo(tipo);
        c.setCorLiturgica(cor);
        c.setMesInicio(mesInicio);
        c.setDiaInicio(diaInicio);
        c.setMesFim(mesFim);
        c.setDiaFim(diaFim);
        c.setFatorDemanda(fator);
        c.setDescricao(desc);
        c.setAnoLiturgicoRef(anoRef);
        return c;
    }

    /**
     * Retorna o peso de precedência litúrgica (1 a 4, menor número = maior prioridade — GNLYC n. 59).
     */
    public int resolvePrecedenciaPeso(TipoCicloLiturgico tipoCiclo) {
        return PrecedenciaLiturgicaPolicy.peso(tipoCiclo);
    }

    /**
     * Valida direitos de alteração manual: permite EXCLUSIVAMENTE para BISPO_DIOCESANO ou PAROCO
     * (Cân. 838 §4 — moderador da liturgia na diocese e cura pastoral da paróquia).
     */
    public void validateManualMutationRights(
            String userRole, String campoModificado, String novoValor, String justificativaPastoral) {
        String roleUpper = userRole != null ? userRole.toUpperCase().replace("ROLE_", "").replace("GLOBAL_", "") : "";
        if (!"PAROCO".equals(roleUpper) && !"BISPO_DIOCESANO".equals(roleUpper)) {
            throw new OperacaoProibidaException("Apenas Bispo Diocesano ou Pároco podem alterar cadastros litúrgicos.");
        }

        if (campoModificado != null) {
            String campoLower = campoModificado.toLowerCase();
            if (campoLower.contains("cicloletra") || campoLower.contains("pascoa") || "ciclo".equals(campoLower)) {
                throw new RegraEclesialImutavelException(
                    "O Ciclo Litúrgico e o Domingo de Páscoa são regras eclesiais imutáveis.");
            }
        }
    }
}
