-- ==============================================================================
-- V044__modulo_dizimo.sql
-- Bounded Context: dizimo (Dizimistas, Devoluções de Dízimo e Sorteios Mensais)
-- Conformidade: LGPD (Lei 13.709/2018), CIC 1983 (Cân. 222, 532, 537, 848, 1260-1267, 1284, 1287)
-- e CNBB Doc. 106 (O Dízimo na Comunidade de Fé).
-- ==============================================================================

CREATE TABLE IF NOT EXISTS calendario.dizimistas (
    id UUID PRIMARY KEY,
    fiel_id UUID NOT NULL UNIQUE,
    unidade_territorial_id UUID NOT NULL,
    codigo_dizimista VARCHAR(20) NOT NULL UNIQUE,
    nome_para_intencao VARCHAR(150),
    data_aniversario_matrimonio DATE,
    dia_preferencial SMALLINT CHECK (dia_preferencial IS NULL OR (dia_preferencial BETWEEN 1 AND 28)),
    valor_compromisso DECIMAL(19, 2) CHECK (valor_compromisso IS NULL OR valor_compromisso > 0),
    meio_preferencial VARCHAR(30),
    status VARCHAR(20) NOT NULL,
    data_adesao DATE NOT NULL,
    consentimento_aceito BOOLEAN NOT NULL,
    consentimento_data_hora_utc TIMESTAMPTZ NOT NULL,
    consentimento_versao VARCHAR(20) NOT NULL,
    autorizar_intencao_aniversario BOOLEAN NOT NULL DEFAULT FALSE,
    autorizar_participacao_sorteio BOOLEAN NOT NULL DEFAULT FALSE,
    motivo_status VARCHAR(300),
    criado_em_utc TIMESTAMPTZ NOT NULL,
    atualizado_em_utc TIMESTAMPTZ NOT NULL,
    criado_por VARCHAR(128) NOT NULL,
    atualizado_por VARCHAR(128) NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_dizimistas_status_unidade
    ON calendario.dizimistas (status, unidade_territorial_id);

COMMENT ON TABLE calendario.dizimistas IS 'Cadastro pastoral de dizimistas vinculados ao Fiel, sob consentimento específico LGPD (Art. 11, I) e caráter voluntário (CNBB Doc. 106).';
COMMENT ON COLUMN calendario.dizimistas.id IS 'Identificador único opaco (UUIDv4) do registro de dizimista.';
COMMENT ON COLUMN calendario.dizimistas.fiel_id IS 'Referência única ao Fiel titular (sem duplicar PII civil já cifrada no módulo fiel).';
COMMENT ON COLUMN calendario.dizimistas.unidade_territorial_id IS 'Matriz ou Comunidade de acolhida pastoral (não representa caixa independente — Cân. 532/537).';
COMMENT ON COLUMN calendario.dizimistas.codigo_dizimista IS 'Código institucional sequencial de identificação do dizimista (ex.: DZ-0001).';
COMMENT ON COLUMN calendario.dizimistas.nome_para_intencao IS 'Nome ou identificação de casal preferida para citação nas intenções da Missa e sorteio.';
COMMENT ON COLUMN calendario.dizimistas.data_aniversario_matrimonio IS 'Data opcional de aniversário de matrimônio para inclusão nas intenções mensais da comunidade.';
COMMENT ON COLUMN calendario.dizimistas.dia_preferencial IS 'Dia preferencial do mês (1 a 28) para a devolução voluntária.';
COMMENT ON COLUMN calendario.dizimistas.valor_compromisso IS 'Valor referencial voluntário mensal estimado (jamais constitui dívida civil ou obrigação exigível).';
COMMENT ON COLUMN calendario.dizimistas.meio_preferencial IS 'Meio preferencial informado para devolução (PIX, DINHEIRO, TRANSFERENCIA, CARTAO_DEBITO, CHEQUE, ENVELOPE).';
COMMENT ON COLUMN calendario.dizimistas.status IS 'Situação cadastral do vínculo de dizimista: ATIVO, PAUSADO ou ENCERRADO.';
COMMENT ON COLUMN calendario.dizimistas.data_adesao IS 'Data de adesão pastoral como dizimista.';
COMMENT ON COLUMN calendario.dizimistas.consentimento_aceito IS 'Confirmação de consentimento específico e destacado para tratamento de dado religioso/financeiro sensível (LGPD Art. 11, I).';
COMMENT ON COLUMN calendario.dizimistas.consentimento_data_hora_utc IS 'Instante UTC em que o consentimento específico de dízimo foi manifestado.';
COMMENT ON COLUMN calendario.dizimistas.consentimento_versao IS 'Versão do termo de consentimento vigente no momento da adesão.';
COMMENT ON COLUMN calendario.dizimistas.autorizar_intencao_aniversario IS 'Opt-in LGPD para citação nas intenções da Missa pelos dizimistas aniversariantes do mês.';
COMMENT ON COLUMN calendario.dizimistas.autorizar_participacao_sorteio IS 'Opt-in LGPD para inclusão na urna do sorteio mensal de lembranças comunitárias.';
COMMENT ON COLUMN calendario.dizimistas.motivo_status IS 'Motivo opcional registrado ao pausar ou encerrar o vínculo de dizimista.';
COMMENT ON COLUMN calendario.dizimistas.criado_em_utc IS 'Instante UTC de criação do registro (Spring Data JPA Auditing).';
COMMENT ON COLUMN calendario.dizimistas.atualizado_em_utc IS 'Instante UTC da última atualização do registro (Spring Data JPA Auditing).';
COMMENT ON COLUMN calendario.dizimistas.criado_por IS 'Identificador do ator que criou o registro (Spring Data JPA Auditing).';
COMMENT ON COLUMN calendario.dizimistas.atualizado_por IS 'Identificador do ator que realizou a última atualização (Spring Data JPA Auditing).';

CREATE TABLE IF NOT EXISTS calendario.devolucoes_dizimo (
    id UUID PRIMARY KEY,
    dizimista_id UUID NOT NULL REFERENCES calendario.dizimistas(id),
    competencia VARCHAR(7) NOT NULL,
    tipo_devolucao VARCHAR(20) NOT NULL,
    valor DECIMAL(19, 2) NOT NULL CHECK (valor > 0),
    data_devolucao DATE NOT NULL,
    meio_pagamento VARCHAR(30) NOT NULL,
    unidade_territorial_id UUID NOT NULL,
    numero_recibo VARCHAR(30) NOT NULL UNIQUE,
    status VARCHAR(20) NOT NULL,
    observacao_interna VARCHAR(300),
    motivo_estorno VARCHAR(300),
    estornado_em_utc TIMESTAMPTZ,
    estornado_por VARCHAR(128),
    criado_em_utc TIMESTAMPTZ NOT NULL,
    atualizado_em_utc TIMESTAMPTZ NOT NULL,
    criado_por VARCHAR(128) NOT NULL,
    atualizado_por VARCHAR(128) NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_devolucoes_competencia_status
    ON calendario.devolucoes_dizimo (competencia, status);
CREATE INDEX IF NOT EXISTS idx_devolucoes_dizimista_competencia
    ON calendario.devolucoes_dizimo (dizimista_id, competencia);
CREATE INDEX IF NOT EXISTS idx_devolucoes_unidade_competencia
    ON calendario.devolucoes_dizimo (unidade_territorial_id, competencia);

COMMENT ON TABLE calendario.devolucoes_dizimo IS 'Lançamentos imutáveis de devolução voluntária de dízimo (Cân. 1284); correções ocorrem exclusivamente por estorno formal auditado.';
COMMENT ON COLUMN calendario.devolucoes_dizimo.id IS 'Identificador único opaco (UUIDv4) da devolução.';
COMMENT ON COLUMN calendario.devolucoes_dizimo.dizimista_id IS 'Referência ao cadastro de dizimista (pode permanecer anonimizado após expurgo LGPD do fiel).';
COMMENT ON COLUMN calendario.devolucoes_dizimo.competencia IS 'Mês de referência no formato AAAA-MM.';
COMMENT ON COLUMN calendario.devolucoes_dizimo.tipo_devolucao IS 'Natureza da devolução: MENSAL, DECIMO_TERCEIRO ou OFERTA_EXTRA.';
COMMENT ON COLUMN calendario.devolucoes_dizimo.valor IS 'Valor monetário da devolução em reais (precisão DECIMAL(19,2), estritamente positivo).';
COMMENT ON COLUMN calendario.devolucoes_dizimo.data_devolucao IS 'Data efetiva em que a devolução foi entregue/recebida.';
COMMENT ON COLUMN calendario.devolucoes_dizimo.meio_pagamento IS 'Meio utilizado na devolução (PIX, DINHEIRO, TRANSFERENCIA, CARTAO_DEBITO, CHEQUE, ENVELOPE).';
COMMENT ON COLUMN calendario.devolucoes_dizimo.unidade_territorial_id IS 'Matriz ou Comunidade de acolhida do lançamento (referência pastoral; caixa único paroquial).';
COMMENT ON COLUMN calendario.devolucoes_dizimo.numero_recibo IS 'Número sequencial anual único do comprovante/recibo (ex.: DZ-2026-000001).';
COMMENT ON COLUMN calendario.devolucoes_dizimo.status IS 'Estado contábil do lançamento: CONFIRMADA ou ESTORNADA.';
COMMENT ON COLUMN calendario.devolucoes_dizimo.observacao_interna IS 'Nota contábil breve e não sensível referente ao recebimento.';
COMMENT ON COLUMN calendario.devolucoes_dizimo.motivo_estorno IS 'Justificativa obrigatória em caso de estorno formal (Cân. 1284).';
COMMENT ON COLUMN calendario.devolucoes_dizimo.estornado_em_utc IS 'Instante UTC em que o estorno foi efetivado.';
COMMENT ON COLUMN calendario.devolucoes_dizimo.estornado_por IS 'Identificador do ator responsável pelo estorno.';
COMMENT ON COLUMN calendario.devolucoes_dizimo.criado_em_utc IS 'Instante UTC de criação do registro (Spring Data JPA Auditing).';
COMMENT ON COLUMN calendario.devolucoes_dizimo.atualizado_em_utc IS 'Instante UTC da última atualização do registro (Spring Data JPA Auditing).';
COMMENT ON COLUMN calendario.devolucoes_dizimo.criado_por IS 'Identificador do ator que criou o registro (Spring Data JPA Auditing).';
COMMENT ON COLUMN calendario.devolucoes_dizimo.atualizado_por IS 'Identificador do ator que realizou a última atualização (Spring Data JPA Auditing).';

CREATE TABLE IF NOT EXISTS calendario.sorteios_dizimo (
    id UUID PRIMARY KEY,
    competencia VARCHAR(7) NOT NULL,
    unidade_territorial_id UUID,
    descricao_presente VARCHAR(200) NOT NULL,
    criterio_elegibilidade VARCHAR(40) NOT NULL,
    excluir_ganhadores_meses INTEGER NOT NULL DEFAULT 12,
    total_elegiveis INTEGER NOT NULL,
    dizimista_ganhador_id UUID NOT NULL REFERENCES calendario.dizimistas(id),
    nome_ganhador_exibicao VARCHAR(150) NOT NULL,
    status_entrega VARCHAR(30) NOT NULL,
    data_entrega DATE,
    entregue_por VARCHAR(128),
    observacao_entrega VARCHAR(300),
    realizado_em_utc TIMESTAMPTZ NOT NULL,
    realizado_por VARCHAR(128) NOT NULL,
    criado_em_utc TIMESTAMPTZ NOT NULL,
    atualizado_em_utc TIMESTAMPTZ NOT NULL,
    criado_por VARCHAR(128) NOT NULL,
    atualizado_por VARCHAR(128) NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_sorteios_competencia_unidade
    ON calendario.sorteios_dizimo (competencia, unidade_territorial_id);
CREATE INDEX IF NOT EXISTS idx_sorteios_ganhador_data
    ON calendario.sorteios_dizimo (dizimista_ganhador_id, realizado_em_utc);

COMMENT ON TABLE calendario.sorteios_dizimo IS 'Registro auditável dos sorteios mensais de lembranças comunitárias aos dizimistas opt-in (SecureRandom).';
COMMENT ON COLUMN calendario.sorteios_dizimo.id IS 'Identificador único opaco (UUIDv4) do sorteio.';
COMMENT ON COLUMN calendario.sorteios_dizimo.competencia IS 'Competência de referência do sorteio no formato AAAA-MM.';
COMMENT ON COLUMN calendario.sorteios_dizimo.unidade_territorial_id IS 'Comunidade abrangida pelo sorteio; nulo indica toda a paróquia.';
COMMENT ON COLUMN calendario.sorteios_dizimo.descricao_presente IS 'Descrição do presente ou lembrança comunitária sorteada.';
COMMENT ON COLUMN calendario.sorteios_dizimo.criterio_elegibilidade IS 'Critério aplicado na seleção dos elegíveis (COM_DEVOLUCAO_NA_COMPETENCIA ou TODOS_ATIVOS_AUTORIZADOS).';
COMMENT ON COLUMN calendario.sorteios_dizimo.excluir_ganhadores_meses IS 'Janela de rodízio em meses para evitar repetição recente de ganhadores.';
COMMENT ON COLUMN calendario.sorteios_dizimo.total_elegiveis IS 'Quantidade total de dizimistas elegíveis na urna no instante do sorteio.';
COMMENT ON COLUMN calendario.sorteios_dizimo.dizimista_ganhador_id IS 'Referência ao dizimista sorteado.';
COMMENT ON COLUMN calendario.sorteios_dizimo.nome_ganhador_exibicao IS 'Nome de exibição autorizado no momento do sorteio (anonimizável em expurgo LGPD).';
COMMENT ON COLUMN calendario.sorteios_dizimo.status_entrega IS 'Status da entrega da lembrança: PENDENTE_ENTREGA ou ENTREGUE.';
COMMENT ON COLUMN calendario.sorteios_dizimo.data_entrega IS 'Data em que a lembrança foi entregue ao ganhador.';
COMMENT ON COLUMN calendario.sorteios_dizimo.entregue_por IS 'Identificador do agente que confirmou a entrega.';
COMMENT ON COLUMN calendario.sorteios_dizimo.observacao_entrega IS 'Observação curta sobre a retirada ou entrega da lembrança.';
COMMENT ON COLUMN calendario.sorteios_dizimo.realizado_em_utc IS 'Instante UTC em que o sorteio foi executado.';
COMMENT ON COLUMN calendario.sorteios_dizimo.realizado_por IS 'Identificador do ator responsável pela execução do sorteio.';
COMMENT ON COLUMN calendario.sorteios_dizimo.criado_em_utc IS 'Instante UTC de criação do registro (Spring Data JPA Auditing).';
COMMENT ON COLUMN calendario.sorteios_dizimo.atualizado_em_utc IS 'Instante UTC da última atualização do registro (Spring Data JPA Auditing).';
COMMENT ON COLUMN calendario.sorteios_dizimo.criado_por IS 'Identificador do ator que criou o registro (Spring Data JPA Auditing).';
COMMENT ON COLUMN calendario.sorteios_dizimo.atualizado_por IS 'Identificador do ator que realizou a última atualização (Spring Data JPA Auditing).';
