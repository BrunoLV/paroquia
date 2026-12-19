/**
 * MIGRAÇÃO: V043__conformidade_canonica_liturgica.sql
 * CONTEXTO: Adequação canônica e litúrgica (CIC 1983, GNLYC/IGMR e Legislação Complementar da CNBB)
 * nos módulos de Sacramentos, Calendário Litúrgico e Clero.
 * REGRA: Expand & Contract (Zero-Downtime), DDL com COMMENT ON e DML idempotente.
 */

-- 1. SACRAMENTOS: alargar condicao_canonica para suportar MINISTRO_EXTRAORDINARIO e LEIGO_DELEGADO.
ALTER TABLE calendario.assento_participantes
    ALTER COLUMN condicao_canonica TYPE character varying(32);

COMMENT ON COLUMN calendario.assento_participantes.condicao_canonica IS 'Para ministros: BISPO, PRESBITERO, DIACONO, MINISTRO_EXTRAORDINARIO (Batismo, Cân. 861 §2) ou LEIGO_DELEGADO (Matrimônio, Cân. 1112).';
COMMENT ON COLUMN calendario.averbacoes_batismo.tipo_evento IS 'Evento averbado: CONFIRMACAO, MATRIMONIO, ORDEM, VOTOS_PERPETUOS, ADOCAO, MUDANCA_RITO, NULIDADE, DISSOLUCAO_MATRIMONIO ou ANOTACAO_DISCIPLINAR (Cân. 535 §2).';
COMMENT ON COLUMN calendario.assentos_sacramentais.visibilidade IS 'COMUM (livro paroquial) ou RESERVADO (matrimônio secreto no arquivo secreto da Cúria Diocesana, Cân. 1133, exclusivo do Bispo Diocesano).';

-- 2. CALENDÁRIO LITÚRGICO: correção da letra do ciclo (ano % 3: 1=A, 2=B, 0=C).
UPDATE calendario.anos_liturgicos
SET ciclo_letra = CASE
    WHEN MOD(ano, 3) = 1 THEN 'A'
    WHEN MOD(ano, 3) = 2 THEN 'B'
    ELSE 'C'
END
WHERE ciclo_letra <> CASE
    WHEN MOD(ano, 3) = 1 THEN 'A'
    WHEN MOD(ano, 3) = 2 THEN 'B'
    ELSE 'C'
END;

-- Correção da cor litúrgica inválida 'DOURADO' -> 'BRANCO' (IGMR n. 346).
UPDATE calendario.tb_ciclo_liturgico
SET cor_liturgica = 'BRANCO'
WHERE UPPER(cor_liturgica) = 'DOURADO';

-- Ajuste dos ciclos de 2026 conforme GNLYC (Páscoa 2026 = 05/04; Batismo do Senhor = 11/01;
-- Quarta de Cinzas = 18/02; Quinta Santa = 02/04; Pentecostes = 24/05; fim do ano = 28/11).
UPDATE calendario.tb_ciclo_liturgico
SET mes_inicio = 12, dia_inicio = 25, mes_fim = 1, dia_fim = 11,
    descricao = 'Celebração do Nascimento do Senhor até o Batismo do Senhor'
WHERE id = 'a1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c62';

UPDATE calendario.tb_ciclo_liturgico
SET mes_inicio = 2, dia_inicio = 18, mes_fim = 4, dia_fim = 2,
    descricao = 'Período de penitência e conversão até a Missa da Ceia do Senhor (GNLYC n. 28)'
WHERE id = 'a1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c63';

UPDATE calendario.tb_ciclo_liturgico
SET nome = 'Tempo Pascal 2026', mes_inicio = 4, dia_inicio = 5, mes_fim = 5, dia_fim = 24,
    descricao = 'Cinquenta dias da Ressurreição do Senhor até Pentecostes'
WHERE id = 'a1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c64';

UPDATE calendario.tb_ciclo_liturgico
SET nome = 'Tempo Comum (Parte II) 2026', mes_inicio = 5, dia_inicio = 25, mes_fim = 11, dia_fim = 28,
    descricao = 'Segunda parte do Tempo Comum, após Pentecostes até a véspera do Advento (GNLYC n. 44)'
WHERE id = 'a1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c66';

INSERT INTO calendario.tb_ciclo_liturgico (
    id, nome, tipo_ciclo, cor_liturgica, mes_inicio, dia_inicio, mes_fim, dia_fim,
    fator_demanda, descricao, ano_liturgico_ref, criado_em_utc, atualizado_em_utc, version
)
VALUES
    ('a1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c67', 'Tríduo Pascal 2026', 'TRIDUO_PASCAL', 'BRANCO',
     4, 2, 4, 5, 3.0, 'Tríduo Pascal da Paixão, Morte e Ressurreição do Senhor (GNLYC n. 18)',
     2026, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 0),
    ('a1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c68', 'Tempo Comum (Parte I) 2026', 'TEMPO_COMUM', 'VERDE',
     1, 12, 2, 17, 1.0, 'Primeira parte do Tempo Comum, após o Batismo do Senhor até a véspera de Cinzas (GNLYC n. 44)',
     2026, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 0)
ON CONFLICT (id) DO NOTHING;

-- Regra canônica/CNBB de transferência dominical para solenidades.
ALTER TABLE calendario.tb_solenidade_liturgica
    ADD COLUMN IF NOT EXISTS regra_transferencia character varying(40) NOT NULL DEFAULT 'NENHUMA';

COMMENT ON COLUMN calendario.tb_solenidade_liturgica.regra_transferencia IS 'Regra canônica/CNBB de transferência ou cálculo especial da data (NENHUMA, DOMINGO_ENTRE_2_E_8_JAN, DOMINGO_SEGUINTE_CNBB, ULTIMO_DOMINGO_ANO_LITURGICO, BATISMO_DO_SENHOR).';

INSERT INTO calendario.tb_solenidade_liturgica (
    id, chave, nome, tipo_solenidade, mes_fixo, dia_fixo, offset_dias_pascoa,
    cor_liturgica, fator_demanda, nivel_prioridade, descricao, ativo, regra_transferencia,
    criado_em_utc, atualizado_em_utc, version
)
VALUES
    ('81000000-0000-0000-0000-000000000001', 'SEXTA_SANTA', 'Sexta-feira da Paixão do Senhor',
     'MOVEL', NULL, NULL, -2, 'VERMELHO', 3.0, 1,
     'Celebração da Paixão do Senhor no Tríduo Pascal (GNLYC n. 59)', true, 'NENHUMA',
     CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 0),
    ('81000000-0000-0000-0000-000000000002', 'NOSSA_SENHORA_APARECIDA', 'Nossa Senhora da Conceição Aparecida',
     'FIXA', 10, 12, NULL, 'BRANCO', 3.0, 1,
     'Solenidade da Padroeira do Brasil no Calendário Próprio da CNBB', true, 'NENHUMA',
     CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 0)
ON CONFLICT (chave) DO NOTHING;

UPDATE calendario.tb_solenidade_liturgica
SET regra_transferencia = 'DOMINGO_ENTRE_2_E_8_JAN'
WHERE chave = 'EPIFANIA';

UPDATE calendario.tb_solenidade_liturgica
SET regra_transferencia = 'DOMINGO_SEGUINTE_CNBB'
WHERE chave IN ('SAO_PEDRO_SAO_PAULO', 'ASSUNCAO_NOSSA_SENHORA', 'TODOS_OS_SANTOS');

UPDATE calendario.tb_solenidade_liturgica
SET regra_transferencia = 'ULTIMO_DOMINGO_ANO_LITURGICO'
WHERE chave = 'CRISTO_REI';

UPDATE calendario.tb_solenidade_liturgica
SET regra_transferencia = 'BATISMO_DO_SENHOR'
WHERE chave = 'BATISMO_DO_SENHOR';

-- 3. CLERO: decreto de provisão nos encargos clericais (Cânn. 523, 539, 547) e instituto religioso.
ALTER TABLE calendario.encargos_clericais
    ADD COLUMN IF NOT EXISTS numero_decreto_provisao character varying(128);

ALTER TABLE calendario.encargos_clericais
    ADD COLUMN IF NOT EXISTS data_decreto_provisao date;

ALTER TABLE calendario.clerigos
    ADD COLUMN IF NOT EXISTS instituto_religioso character varying(160);

COMMENT ON COLUMN calendario.encargos_clericais.numero_decreto_provisao IS 'Número do decreto episcopal de provisão canônica do encargo (Cânn. 523, 539 e 547).';
COMMENT ON COLUMN calendario.encargos_clericais.data_decreto_provisao IS 'Data do decreto episcopal de provisão canônica do encargo.';
COMMENT ON COLUMN calendario.clerigos.instituto_religioso IS 'Instituto de vida consagrada ou sociedade de vida apostólica de pertença, quando aplicável (distinto dos graus da Ordem, Cân. 1009 §1).';
