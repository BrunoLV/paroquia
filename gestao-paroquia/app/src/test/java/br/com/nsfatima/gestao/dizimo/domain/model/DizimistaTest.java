package br.com.nsfatima.gestao.dizimo.domain.model;

import br.com.nsfatima.gestao.dizimo.domain.exception.DizimoDomainException;
import br.com.nsfatima.gestao.dizimo.domain.type.MeioDevolucao;
import br.com.nsfatima.gestao.dizimo.domain.type.StatusDizimista;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class DizimistaTest {

    private static final Instant AGORA = Instant.parse("2026-12-20T12:00:00Z");

    private DadosCadastroDizimista dadosValidos(boolean intencao, boolean sorteio) {
        return new DadosCadastroDizimista(
                UUID.randomUUID(),
                "Casal José e Maria",
                LocalDate.of(2010, 5, 14),
                10,
                new BigDecimal("150.00"),
                MeioDevolucao.PIX,
                intencao,
                sorteio
        );
    }

    @Test
    void deveRecusarCadastroSemConsentimentoEspecificoLgpd() {
        assertThatThrownBy(() -> Dizimista.cadastrar(
                UUID.randomUUID(), "DZ-0001", LocalDate.of(2026, 12, 1),
                false, dadosValidos(false, false), AGORA))
                .isInstanceOf(DizimoDomainException.class)
                .hasMessageContaining("consentimento");
    }

    @Test
    void deveValidarDiaPreferencialEValorCompromissoPositivo() {
        UUID unidade = UUID.randomUUID();
        DadosCadastroDizimista diaInvalido = new DadosCadastroDizimista(
                unidade, null, null, 30, new BigDecimal("100.00"), MeioDevolucao.PIX, false, false);
        assertThatThrownBy(() -> Dizimista.cadastrar(
                UUID.randomUUID(), "DZ-0002", LocalDate.now(), true, diaInvalido, AGORA))
                .isInstanceOf(DizimoDomainException.class)
                .hasMessageContaining("1 e 28");

        DadosCadastroDizimista valorZero = new DadosCadastroDizimista(
                unidade, null, null, 10, BigDecimal.ZERO, MeioDevolucao.PIX, false, false);
        assertThatThrownBy(() -> Dizimista.cadastrar(
                UUID.randomUUID(), "DZ-0003", LocalDate.now(), true, valorZero, AGORA))
                .isInstanceOf(DizimoDomainException.class)
                .hasMessageContaining("maior que zero");
    }

    @Test
    void deveAnonimizarRevogandoOptInsEDadosIdentificadores() {
        Dizimista dz = Dizimista.cadastrar(
                UUID.randomUUID(), "DZ-0004", LocalDate.of(2025, 1, 1), true, dadosValidos(true, true), AGORA);

        dz.anonimizarPorLgpd();

        assertThat(dz.getStatus()).isEqualTo(StatusDizimista.ENCERRADO);
        assertThat(dz.getNomeParaIntencao()).isNull();
        assertThat(dz.getDataAniversarioMatrimonio()).isNull();
        assertThat(dz.getValorCompromisso()).isNull();
        assertThat(dz.isAutorizarIntencaoAniversario()).isFalse();
        assertThat(dz.isAutorizarParticipacaoSorteio()).isFalse();
        assertThat(dz.nomeExibicaoLiturgica(null)).isEqualTo("Dizimista");
    }
}
