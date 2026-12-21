-- V046: Módulo Catequese (Infantil / 1ª Eucaristia, Perseverança, Crisma e Adultos / IVC)
-- Conformidade: CIC 1983 (Cânn. 206, 230 §1, 535, 773-780, 843, 848, 882-891, 913-914, 983),
-- Antiquum Ministerium (2021), Diretório Vaticano (2020), DNC/CNBB Doc. 107 e LGPD (Lei 13.709/2018).

CREATE TABLE IF NOT EXISTS calendario.planos_catequese (
    id                          UUID PRIMARY KEY,
    ano_referencia              INT NOT NULL,
    unidade_territorial_id      UUID,
    titulo                      VARCHAR(200) NOT NULL,
    diretriz_diocesana          TEXT,
    objetivos_pastorais         TEXT,
    plano_formacao_catequistas  TEXT,
    plano_encontros_familias    TEXT,
    idade_minima_infantil       INT NOT NULL DEFAULT 7,
    idade_minima_crisma         INT NOT NULL DEFAULT 14,
    idade_minima_adultos        INT NOT NULL DEFAULT 18,
    status                      VARCHAR(30) NOT NULL DEFAULT 'RASCUNHO',
    homologado_por              VARCHAR(128),
    homologado_em_utc           TIMESTAMPTZ,
    criado_em_utc               TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    atualizado_em_utc           TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    criado_por                  VARCHAR(128) NOT NULL DEFAULT 'sistema',
    atualizado_por              VARCHAR(128) NOT NULL DEFAULT 'sistema'
);

CREATE INDEX IF NOT EXISTS idx_planos_catequese_ano_status
    ON calendario.planos_catequese (ano_referencia, status);

COMMENT ON TABLE calendario.planos_catequese IS 'Planos paroquiais ou comunitários de catequese (Cân. 776 CIC).';
COMMENT ON COLUMN calendario.planos_catequese.id IS 'Identificador único do plano de catequese.';
COMMENT ON COLUMN calendario.planos_catequese.ano_referencia IS 'Ano civil/pastoral de vigência do plano.';
COMMENT ON COLUMN calendario.planos_catequese.unidade_territorial_id IS 'Comunidade/Matriz específica ou NULL para âmbito paroquial.';
COMMENT ON COLUMN calendario.planos_catequese.titulo IS 'Título descritivo do plano de catequese.';
COMMENT ON COLUMN calendario.planos_catequese.diretriz_diocesana IS 'Referências e orientações diocesanas adotadas.';
COMMENT ON COLUMN calendario.planos_catequese.objetivos_pastorais IS 'Metas e prioridades evangelizadoras do período.';
COMMENT ON COLUMN calendario.planos_catequese.plano_formacao_catequistas IS 'Planejamento de formação contínua dos catequistas (Cân. 780).';
COMMENT ON COLUMN calendario.planos_catequese.plano_encontros_familias IS 'Planejamento de encontros e integração com as famílias (Cân. 774).';
COMMENT ON COLUMN calendario.planos_catequese.idade_minima_infantil IS 'Idade referencial mínima para iniciação infantil.';
COMMENT ON COLUMN calendario.planos_catequese.idade_minima_crisma IS 'Idade referencial mínima para Crisma de jovens.';
COMMENT ON COLUMN calendario.planos_catequese.idade_minima_adultos IS 'Idade referencial mínima para catequese de adultos.';
COMMENT ON COLUMN calendario.planos_catequese.status IS 'Ciclo de vida: RASCUNHO, VIGENTE, ENCERRADO, ARQUIVADO.';
COMMENT ON COLUMN calendario.planos_catequese.homologado_por IS 'Identificador do Pároco ou Bispo que homologou o plano.';
COMMENT ON COLUMN calendario.planos_catequese.homologado_em_utc IS 'Data/hora UTC da homologação.';
COMMENT ON COLUMN calendario.planos_catequese.criado_em_utc IS 'Data/hora UTC de criação do registro.';
COMMENT ON COLUMN calendario.planos_catequese.atualizado_em_utc IS 'Data/hora UTC da última atualização.';
COMMENT ON COLUMN calendario.planos_catequese.criado_por IS 'Ator criador do registro.';
COMMENT ON COLUMN calendario.planos_catequese.atualizado_por IS 'Ator da última atualização.';

CREATE TABLE IF NOT EXISTS calendario.itinerarios_catequeticos (
    id                UUID PRIMARY KEY,
    codigo            VARCHAR(64) NOT NULL UNIQUE,
    nome              VARCHAR(200) NOT NULL,
    modalidade        VARCHAR(40) NOT NULL,
    modelo_itinerario VARCHAR(40) NOT NULL,
    descricao         TEXT,
    ativo             BOOLEAN NOT NULL DEFAULT TRUE,
    criado_em_utc     TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    atualizado_em_utc TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    criado_por        VARCHAR(128) NOT NULL DEFAULT 'sistema',
    atualizado_por    VARCHAR(128) NOT NULL DEFAULT 'sistema'
);

CREATE INDEX IF NOT EXISTS idx_itinerarios_modalidade_modelo
    ON calendario.itinerarios_catequeticos (modalidade, modelo_itinerario, ativo);

COMMENT ON TABLE calendario.itinerarios_catequeticos IS 'Catálogo de itinerários catequéticos (IVC/RICA ou planejamento próprio).';
COMMENT ON COLUMN calendario.itinerarios_catequeticos.id IS 'Identificador único do itinerário.';
COMMENT ON COLUMN calendario.itinerarios_catequeticos.codigo IS 'Código único e estável do itinerário.';
COMMENT ON COLUMN calendario.itinerarios_catequeticos.nome IS 'Nome do itinerário catequético.';
COMMENT ON COLUMN calendario.itinerarios_catequeticos.modalidade IS 'INFANTIL_EUCARISTIA, PERSEVERANCA, CRISMA_JOVENS ou ADULTOS_IVC.';
COMMENT ON COLUMN calendario.itinerarios_catequeticos.modelo_itinerario IS 'IVC_RICA ou PLANEJAMENTO_PROPRIO.';
COMMENT ON COLUMN calendario.itinerarios_catequeticos.descricao IS 'Visão geral pedagógico-pastoral do itinerário.';
COMMENT ON COLUMN calendario.itinerarios_catequeticos.ativo IS 'Indica se o itinerário está disponível para vínculo em novas turmas.';
COMMENT ON COLUMN calendario.itinerarios_catequeticos.criado_em_utc IS 'Data/hora UTC de criação.';
COMMENT ON COLUMN calendario.itinerarios_catequeticos.atualizado_em_utc IS 'Data/hora UTC da última atualização.';
COMMENT ON COLUMN calendario.itinerarios_catequeticos.criado_por IS 'Ator criador.';
COMMENT ON COLUMN calendario.itinerarios_catequeticos.atualizado_por IS 'Ator atualizador.';

CREATE TABLE IF NOT EXISTS calendario.etapas_itinerario (
    id                UUID PRIMARY KEY,
    itinerario_id     UUID NOT NULL REFERENCES calendario.itinerarios_catequeticos (id) ON DELETE CASCADE,
    ordem             INT NOT NULL,
    nome              VARCHAR(160) NOT NULL,
    tempo_catecumenal VARCHAR(40),
    sacramentos_alvo  VARCHAR(200),
    descricao         TEXT,
    criado_em_utc     TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    atualizado_em_utc TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    criado_por        VARCHAR(128) NOT NULL DEFAULT 'sistema',
    atualizado_por    VARCHAR(128) NOT NULL DEFAULT 'sistema'
);

CREATE INDEX IF NOT EXISTS idx_etapas_itinerario_ordem
    ON calendario.etapas_itinerario (itinerario_id, ordem);

COMMENT ON TABLE calendario.etapas_itinerario IS 'Etapas ou ciclos internos de um itinerário catequético.';
COMMENT ON COLUMN calendario.etapas_itinerario.id IS 'Identificador único da etapa.';
COMMENT ON COLUMN calendario.etapas_itinerario.itinerario_id IS 'Itinerário ao qual a etapa pertence.';
COMMENT ON COLUMN calendario.etapas_itinerario.ordem IS 'Ordem sequencial da etapa.';
COMMENT ON COLUMN calendario.etapas_itinerario.nome IS 'Nome da etapa (ex.: Etapa 1, Tempo do Catecumenato).';
COMMENT ON COLUMN calendario.etapas_itinerario.tempo_catecumenal IS 'Tempo catecumenal opcional (PRE_CATECUMENATO, CATECUMENATO etc.).';
COMMENT ON COLUMN calendario.etapas_itinerario.sacramentos_alvo IS 'Lista separada por vírgula de sacramentos alvo (BATISMO, PRIMEIRA_EUCARISTIA, CONFIRMACAO).';
COMMENT ON COLUMN calendario.etapas_itinerario.descricao IS 'Descrição e objetivos da etapa.';
COMMENT ON COLUMN calendario.etapas_itinerario.criado_em_utc IS 'Data/hora UTC de criação.';
COMMENT ON COLUMN calendario.etapas_itinerario.atualizado_em_utc IS 'Data/hora UTC de atualização.';
COMMENT ON COLUMN calendario.etapas_itinerario.criado_por IS 'Ator criador.';
COMMENT ON COLUMN calendario.etapas_itinerario.atualizado_por IS 'Ator atualizador.';

CREATE TABLE IF NOT EXISTS calendario.encontros_conteudo (
    id                 UUID PRIMARY KEY,
    etapa_id           UUID NOT NULL REFERENCES calendario.etapas_itinerario (id) ON DELETE CASCADE,
    ordem              INT NOT NULL,
    tema               VARCHAR(200) NOT NULL,
    tempo_catecumenal  VARCHAR(40),
    tarefa_catequese   VARCHAR(40),
    referencia_biblica VARCHAR(250),
    objetivo_pastoral  TEXT,
    atividade_familia  TEXT,
    rito_sugerido      VARCHAR(60),
    criado_em_utc      TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    atualizado_em_utc  TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    criado_por         VARCHAR(128) NOT NULL DEFAULT 'sistema',
    atualizado_por     VARCHAR(128) NOT NULL DEFAULT 'sistema'
);

CREATE INDEX IF NOT EXISTS idx_encontros_conteudo_etapa_ordem
    ON calendario.encontros_conteudo (etapa_id, ordem);

COMMENT ON TABLE calendario.encontros_conteudo IS 'Conteúdos pretendidos (guia flexível) de cada etapa do itinerário.';
COMMENT ON COLUMN calendario.encontros_conteudo.id IS 'Identificador único do conteúdo.';
COMMENT ON COLUMN calendario.encontros_conteudo.etapa_id IS 'Etapa do itinerário.';
COMMENT ON COLUMN calendario.encontros_conteudo.ordem IS 'Ordem sugerida do encontro.';
COMMENT ON COLUMN calendario.encontros_conteudo.tema IS 'Tema central do encontro.';
COMMENT ON COLUMN calendario.encontros_conteudo.tempo_catecumenal IS 'Tempo catecumenal opcional associado ao tema.';
COMMENT ON COLUMN calendario.encontros_conteudo.tarefa_catequese IS 'Tarefa da catequese conforme Diretório Vaticano 2020.';
COMMENT ON COLUMN calendario.encontros_conteudo.referencia_biblica IS 'Passagem bíblica ou número do Catecismo da Igreja Católica.';
COMMENT ON COLUMN calendario.encontros_conteudo.objetivo_pastoral IS 'Objetivo formativo/experiencial do encontro.';
COMMENT ON COLUMN calendario.encontros_conteudo.atividade_familia IS 'Sugestão de vivência em família.';
COMMENT ON COLUMN calendario.encontros_conteudo.rito_sugerido IS 'Rito litúrgico/catecumenal opcional sugerido.';
COMMENT ON COLUMN calendario.encontros_conteudo.criado_em_utc IS 'Data/hora UTC de criação.';
COMMENT ON COLUMN calendario.encontros_conteudo.atualizado_em_utc IS 'Data/hora UTC de atualização.';
COMMENT ON COLUMN calendario.encontros_conteudo.criado_por IS 'Ator criador.';
COMMENT ON COLUMN calendario.encontros_conteudo.atualizado_por IS 'Ator atualizador.';

CREATE TABLE IF NOT EXISTS calendario.itinerario_materiais_didaticos (
    id                UUID PRIMARY KEY,
    itinerario_id     UUID NOT NULL REFERENCES calendario.itinerarios_catequeticos (id) ON DELETE CASCADE,
    etapa_id          UUID REFERENCES calendario.etapas_itinerario (id) ON DELETE SET NULL,
    titulo            VARCHAR(200) NOT NULL,
    editora           VARCHAR(160),
    autor_organizador VARCHAR(160),
    edicao_isbn       VARCHAR(80),
    tipo_material     VARCHAR(40) NOT NULL,
    observacao        TEXT,
    criado_em_utc     TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    atualizado_em_utc TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    criado_por        VARCHAR(128) NOT NULL DEFAULT 'sistema',
    atualizado_por    VARCHAR(128) NOT NULL DEFAULT 'sistema'
);

CREATE INDEX IF NOT EXISTS idx_materiais_itinerario
    ON calendario.itinerario_materiais_didaticos (itinerario_id);

COMMENT ON TABLE calendario.itinerario_materiais_didaticos IS 'Materiais impressos e subsídios adotados no itinerário catequético.';
COMMENT ON COLUMN calendario.itinerario_materiais_didaticos.id IS 'Identificador único do material didático.';
COMMENT ON COLUMN calendario.itinerario_materiais_didaticos.itinerario_id IS 'Itinerário ao qual o material pertence.';
COMMENT ON COLUMN calendario.itinerario_materiais_didaticos.etapa_id IS 'Etapa específica opcional ou NULL para todo o itinerário.';
COMMENT ON COLUMN calendario.itinerario_materiais_didaticos.titulo IS 'Título da obra/subsídio (ex.: Confirmados na Fé).';
COMMENT ON COLUMN calendario.itinerario_materiais_didaticos.editora IS 'Editora responsável (ex.: Editora Paulus).';
COMMENT ON COLUMN calendario.itinerario_materiais_didaticos.autor_organizador IS 'Autor ou comissão organizadora.';
COMMENT ON COLUMN calendario.itinerario_materiais_didaticos.edicao_isbn IS 'Edição ou código ISBN.';
COMMENT ON COLUMN calendario.itinerario_materiais_didaticos.tipo_material IS 'LIVRO_CATEQUIZANDO, MANUAL_CATEQUISTA, BIBLIA_CATECISMO, SUBSIDIO_FAMILIA, APOSTILA_PAROQUIAL ou OUTRO.';
COMMENT ON COLUMN calendario.itinerario_materiais_didaticos.observacao IS 'Orientações de uso (respeitando gratuidade — Cân. 848).';
COMMENT ON COLUMN calendario.itinerario_materiais_didaticos.criado_em_utc IS 'Data/hora UTC de criação.';
COMMENT ON COLUMN calendario.itinerario_materiais_didaticos.atualizado_em_utc IS 'Data/hora UTC de atualização.';
COMMENT ON COLUMN calendario.itinerario_materiais_didaticos.criado_por IS 'Ator criador.';
COMMENT ON COLUMN calendario.itinerario_materiais_didaticos.atualizado_por IS 'Ator atualizador.';

CREATE TABLE IF NOT EXISTS calendario.ministros_catequistas (
    id                                UUID PRIMARY KEY,
    fiel_id                           UUID NOT NULL UNIQUE,
    data_instituicao                  DATE NOT NULL,
    diocese_instituicao               VARCHAR(160) NOT NULL,
    referencia_decreto                VARCHAR(160),
    termo_protecao_menores_em         DATE,
    termo_protecao_menores_valido_ate DATE,
    ativo                             BOOLEAN NOT NULL DEFAULT TRUE,
    criado_em_utc                     TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    atualizado_em_utc                 TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    criado_por                        VARCHAR(128) NOT NULL DEFAULT 'sistema',
    atualizado_por                    VARCHAR(128) NOT NULL DEFAULT 'sistema'
);

COMMENT ON TABLE calendario.ministros_catequistas IS 'Registro canônico de Ministros Catequistas instituídos (Antiquum Ministerium — Cân. 230 §1).';
COMMENT ON COLUMN calendario.ministros_catequistas.id IS 'Identificador único do registro ministerial.';
COMMENT ON COLUMN calendario.ministros_catequistas.fiel_id IS 'Referência ao fiel instituído como Ministro Catequista.';
COMMENT ON COLUMN calendario.ministros_catequistas.data_instituicao IS 'Data do rito de instituição ministerial.';
COMMENT ON COLUMN calendario.ministros_catequistas.diocese_instituicao IS 'Diocese que conferiu a instituição.';
COMMENT ON COLUMN calendario.ministros_catequistas.referencia_decreto IS 'Referência do decreto/provisão diocesana.';
COMMENT ON COLUMN calendario.ministros_catequistas.termo_protecao_menores_em IS 'Data de assinatura do termo de proteção de menores.';
COMMENT ON COLUMN calendario.ministros_catequistas.termo_protecao_menores_valido_ate IS 'Último dia de validade do termo de proteção de menores.';
COMMENT ON COLUMN calendario.ministros_catequistas.ativo IS 'Indica se o ministério está ativo na paróquia.';
COMMENT ON COLUMN calendario.ministros_catequistas.criado_em_utc IS 'Data/hora UTC de criação.';
COMMENT ON COLUMN calendario.ministros_catequistas.atualizado_em_utc IS 'Data/hora UTC de atualização.';
COMMENT ON COLUMN calendario.ministros_catequistas.criado_por IS 'Ator criador.';
COMMENT ON COLUMN calendario.ministros_catequistas.atualizado_por IS 'Ator atualizador.';

CREATE TABLE IF NOT EXISTS calendario.turmas_catequese (
    id                     UUID PRIMARY KEY,
    plano_catequese_id     UUID NOT NULL REFERENCES calendario.planos_catequese (id),
    itinerario_id          UUID REFERENCES calendario.itinerarios_catequeticos (id),
    etapa_itinerario_id    UUID REFERENCES calendario.etapas_itinerario (id),
    unidade_territorial_id UUID NOT NULL,
    organizacao_id         UUID NOT NULL,
    local_id               UUID,
    codigo                 VARCHAR(40) NOT NULL UNIQUE,
    nome                   VARCHAR(160) NOT NULL,
    modalidade             VARCHAR(40) NOT NULL,
    modelo_itinerario      VARCHAR(40) NOT NULL,
    dia_semana             VARCHAR(20),
    horario_inicio         TIME,
    horario_fim            TIME,
    data_inicio            DATE NOT NULL,
    data_fim_prevista      DATE,
    capacidade_vagas       INT NOT NULL DEFAULT 25,
    status                 VARCHAR(30) NOT NULL DEFAULT 'PLANEJADA',
    criado_em_utc          TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    atualizado_em_utc      TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    criado_por             VARCHAR(128) NOT NULL DEFAULT 'sistema',
    atualizado_por         VARCHAR(128) NOT NULL DEFAULT 'sistema'
);

CREATE INDEX IF NOT EXISTS idx_turmas_catequese_plano_status
    ON calendario.turmas_catequese (plano_catequese_id, status);
CREATE INDEX IF NOT EXISTS idx_turmas_catequese_unidade
    ON calendario.turmas_catequese (unidade_territorial_id, modalidade);

COMMENT ON TABLE calendario.turmas_catequese IS 'Turmas de catequese com modelo pedagógico explícito e vínculo opcional de itinerário.';
COMMENT ON COLUMN calendario.turmas_catequese.id IS 'Identificador único da turma.';
COMMENT ON COLUMN calendario.turmas_catequese.plano_catequese_id IS 'Plano de catequese ao qual a turma pertence.';
COMMENT ON COLUMN calendario.turmas_catequese.itinerario_id IS 'Itinerário vinculado; quando NULL, a turma recebe marca visual Sem itinerário vinculado.';
COMMENT ON COLUMN calendario.turmas_catequese.etapa_itinerario_id IS 'Etapa específica do itinerário vinculada à turma.';
COMMENT ON COLUMN calendario.turmas_catequese.unidade_territorial_id IS 'Matriz ou comunidade onde a turma se reúne.';
COMMENT ON COLUMN calendario.turmas_catequese.organizacao_id IS 'Organização da Pastoral da Catequese responsável para reservas e agenda.';
COMMENT ON COLUMN calendario.turmas_catequese.local_id IS 'Sala/local padrão sugerido para os encontros da turma.';
COMMENT ON COLUMN calendario.turmas_catequese.codigo IS 'Código identificador único da turma.';
COMMENT ON COLUMN calendario.turmas_catequese.nome IS 'Nome amigável da turma.';
COMMENT ON COLUMN calendario.turmas_catequese.modalidade IS 'INFANTIL_EUCARISTIA, PERSEVERANCA, CRISMA_JOVENS ou ADULTOS_IVC.';
COMMENT ON COLUMN calendario.turmas_catequese.modelo_itinerario IS 'IVC_RICA ou PLANEJAMENTO_PROPRIO explicitado na abertura.';
COMMENT ON COLUMN calendario.turmas_catequese.dia_semana IS 'Dia da semana habitual dos encontros.';
COMMENT ON COLUMN calendario.turmas_catequese.horario_inicio IS 'Horário habitual de início.';
COMMENT ON COLUMN calendario.turmas_catequese.horario_fim IS 'Horário habitual de término.';
COMMENT ON COLUMN calendario.turmas_catequese.data_inicio IS 'Data de início da turma.';
COMMENT ON COLUMN calendario.turmas_catequese.data_fim_prevista IS 'Data prevista de encerramento.';
COMMENT ON COLUMN calendario.turmas_catequese.capacidade_vagas IS 'Capacidade máxima orientativa de catequizandos.';
COMMENT ON COLUMN calendario.turmas_catequese.status IS 'PLANEJADA, INSCRICOES_ABERTAS, EM_ANDAMENTO, CONCLUIDA ou CANCELADA.';
COMMENT ON COLUMN calendario.turmas_catequese.criado_em_utc IS 'Data/hora UTC de criação.';
COMMENT ON COLUMN calendario.turmas_catequese.atualizado_em_utc IS 'Data/hora UTC de atualização.';
COMMENT ON COLUMN calendario.turmas_catequese.criado_por IS 'Ator criador.';
COMMENT ON COLUMN calendario.turmas_catequese.atualizado_por IS 'Ator atualizador.';

CREATE TABLE IF NOT EXISTS calendario.turma_catequistas (
    id                UUID PRIMARY KEY,
    turma_id          UUID NOT NULL REFERENCES calendario.turmas_catequese (id) ON DELETE CASCADE,
    fiel_id           UUID NOT NULL,
    qualificacao      VARCHAR(40) NOT NULL,
    papel_na_turma    VARCHAR(60) NOT NULL DEFAULT 'CATEQUISTA',
    criado_em_utc     TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    atualizado_em_utc TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    criado_por        VARCHAR(128) NOT NULL DEFAULT 'sistema',
    atualizado_por    VARCHAR(128) NOT NULL DEFAULT 'sistema',
    CONSTRAINT uq_turma_catequista UNIQUE (turma_id, fiel_id)
);

COMMENT ON TABLE calendario.turma_catequistas IS 'Catequistas qualificados (Pastoral da Catequese ou Ministro Catequista) alocados em cada turma.';
COMMENT ON COLUMN calendario.turma_catequistas.id IS 'Identificador único da alocação.';
COMMENT ON COLUMN calendario.turma_catequistas.turma_id IS 'Turma vinculada.';
COMMENT ON COLUMN calendario.turma_catequistas.fiel_id IS 'Identificador do fiel catequista.';
COMMENT ON COLUMN calendario.turma_catequistas.qualificacao IS 'MEMBRO_PASTORAL_CATEQUESE ou MINISTRO_CATEQUISTA.';
COMMENT ON COLUMN calendario.turma_catequistas.papel_na_turma IS 'Função na turma (CATEQUISTA, AUXILIAR etc.).';
COMMENT ON COLUMN calendario.turma_catequistas.criado_em_utc IS 'Data/hora UTC de criação.';
COMMENT ON COLUMN calendario.turma_catequistas.atualizado_em_utc IS 'Data/hora UTC de atualização.';
COMMENT ON COLUMN calendario.turma_catequistas.criado_por IS 'Ator criador.';
COMMENT ON COLUMN calendario.turma_catequistas.atualizado_por IS 'Ator atualizador.';

CREATE TABLE IF NOT EXISTS calendario.encontros_turma (
    id                   UUID PRIMARY KEY,
    turma_id             UUID NOT NULL REFERENCES calendario.turmas_catequese (id) ON DELETE CASCADE,
    tipo_evento_turma    VARCHAR(40) NOT NULL DEFAULT 'ENCONTRO_REGULAR',
    titulo               VARCHAR(200) NOT NULL,
    descricao            TEXT,
    data_hora_inicio_utc TIMESTAMPTZ NOT NULL,
    data_hora_fim_utc    TIMESTAMPTZ NOT NULL,
    local_id             UUID,
    ativo_ids_json       TEXT,
    evento_calendario_id UUID,
    encontro_conteudo_id UUID REFERENCES calendario.encontros_conteudo (id) ON DELETE SET NULL,
    status               VARCHAR(30) NOT NULL DEFAULT 'AGENDADO',
    criado_em_utc        TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    atualizado_em_utc    TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    criado_por           VARCHAR(128) NOT NULL DEFAULT 'sistema',
    atualizado_por       VARCHAR(128) NOT NULL DEFAULT 'sistema'
);

CREATE INDEX IF NOT EXISTS idx_encontros_turma_data
    ON calendario.encontros_turma (turma_id, data_hora_inicio_utc);
CREATE INDEX IF NOT EXISTS idx_encontros_turma_evento
    ON calendario.encontros_turma (evento_calendario_id);

COMMENT ON TABLE calendario.encontros_turma IS 'Agenda vinculada da turma sincronizada com o módulo calendário e reservas.';
COMMENT ON COLUMN calendario.encontros_turma.id IS 'Identificador único do item da agenda.';
COMMENT ON COLUMN calendario.encontros_turma.turma_id IS 'Turma proprietária do evento.';
COMMENT ON COLUMN calendario.encontros_turma.tipo_evento_turma IS 'ENCONTRO_REGULAR, ENCONTRO_FAMILIAS, RETIRO ou EVENTO_EXTRA.';
COMMENT ON COLUMN calendario.encontros_turma.titulo IS 'Título do encontro/evento.';
COMMENT ON COLUMN calendario.encontros_turma.descricao IS 'Descrição ou pauta do encontro.';
COMMENT ON COLUMN calendario.encontros_turma.data_hora_inicio_utc IS 'Início do encontro em UTC.';
COMMENT ON COLUMN calendario.encontros_turma.data_hora_fim_utc IS 'Término do encontro em UTC.';
COMMENT ON COLUMN calendario.encontros_turma.local_id IS 'Local reservado/alocado para o encontro.';
COMMENT ON COLUMN calendario.encontros_turma.ativo_ids_json IS 'Lista JSON de IDs de ativos patrimoniais reservados via calendário.';
COMMENT ON COLUMN calendario.encontros_turma.evento_calendario_id IS 'Identificador do evento oficial correspondente no módulo calendário.';
COMMENT ON COLUMN calendario.encontros_turma.encontro_conteudo_id IS 'Conteúdo previsto do itinerário associado opcionalmente.';
COMMENT ON COLUMN calendario.encontros_turma.status IS 'AGENDADO, REALIZADO ou CANCELADO.';
COMMENT ON COLUMN calendario.encontros_turma.criado_em_utc IS 'Data/hora UTC de criação.';
COMMENT ON COLUMN calendario.encontros_turma.atualizado_em_utc IS 'Data/hora UTC de atualização.';
COMMENT ON COLUMN calendario.encontros_turma.criado_por IS 'Ator criador.';
COMMENT ON COLUMN calendario.encontros_turma.atualizado_por IS 'Ator atualizador.';

CREATE TABLE IF NOT EXISTS calendario.inscricoes_catequese (
    id                             UUID PRIMARY KEY,
    turma_id                       UUID REFERENCES calendario.turmas_catequese (id) ON DELETE SET NULL,
    catequizando_fiel_id           UUID NOT NULL,
    modalidade                     VARCHAR(40) NOT NULL,
    unidade_territorial_id         UUID NOT NULL,
    data_inscricao                 DATE NOT NULL,
    ja_batizado                    BOOLEAN NOT NULL DEFAULT FALSE,
    ja_fez_primeira_eucaristia     BOOLEAN NOT NULL DEFAULT FALSE,
    ja_crismado                    BOOLEAN NOT NULL DEFAULT FALSE,
    condicao_catecumenal           VARCHAR(40) NOT NULL,
    paroquia_batismo               VARCHAR(160),
    diocese_batismo                VARCHAR(160),
    livro_batismo                  VARCHAR(40),
    folha_batismo                  VARCHAR(40),
    termo_batismo                  VARCHAR(40),
    responsavel_fiel_id            UUID,
    responsavel_nome               VARCHAR(512),
    responsavel_cpf                VARCHAR(512),
    parentesco_responsavel         VARCHAR(60),
    consentimento_lgpd_aceito      BOOLEAN NOT NULL DEFAULT FALSE,
    consentimento_data_hora_utc    TIMESTAMPTZ,
    necessidade_adaptacao_pedagogica TEXT,
    observacao_acompanhamento      TEXT,
    admissao_tardia                BOOLEAN NOT NULL DEFAULT FALSE,
    motivo_admissao_tardia         TEXT,
    parecer_discernimento          TEXT,
    discernimento_decidido_por     VARCHAR(128),
    discernimento_decidido_em_utc  TIMESTAMPTZ,
    status                         VARCHAR(40) NOT NULL DEFAULT 'INSCRITA',
    criado_em_utc                  TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    atualizado_em_utc              TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    criado_por                     VARCHAR(128) NOT NULL DEFAULT 'sistema',
    atualizado_por                 VARCHAR(128) NOT NULL DEFAULT 'sistema'
);

CREATE INDEX IF NOT EXISTS idx_inscricoes_catequese_turma_status
    ON calendario.inscricoes_catequese (turma_id, status);
CREATE INDEX IF NOT EXISTS idx_inscricoes_catequese_fiel
    ON calendario.inscricoes_catequese (catequizando_fiel_id);
CREATE INDEX IF NOT EXISTS idx_inscricoes_catequese_modalidade_unidade
    ON calendario.inscricoes_catequese (modalidade, unidade_territorial_id);

COMMENT ON TABLE calendario.inscricoes_catequese IS 'Inscrições de catequizandos (sempre vinculadas a Fiel; Art. 14 LGPD; sem taxas nem confissão individual).';
COMMENT ON COLUMN calendario.inscricoes_catequese.id IS 'Identificador único da inscrição.';
COMMENT ON COLUMN calendario.inscricoes_catequese.turma_id IS 'Turma enturmada ou NULL quando em fila de espera.';
COMMENT ON COLUMN calendario.inscricoes_catequese.catequizando_fiel_id IS 'Fiel inscrito como catequizando.';
COMMENT ON COLUMN calendario.inscricoes_catequese.modalidade IS 'INFANTIL_EUCARISTIA, PERSEVERANCA, CRISMA_JOVENS ou ADULTOS_IVC.';
COMMENT ON COLUMN calendario.inscricoes_catequese.unidade_territorial_id IS 'Comunidade/Matriz de inscrição.';
COMMENT ON COLUMN calendario.inscricoes_catequese.data_inscricao IS 'Data efetiva da inscrição.';
COMMENT ON COLUMN calendario.inscricoes_catequese.ja_batizado IS 'Indica se o catequizando já recebeu o Batismo.';
COMMENT ON COLUMN calendario.inscricoes_catequese.ja_fez_primeira_eucaristia IS 'Indica se já recebeu a Primeira Eucaristia.';
COMMENT ON COLUMN calendario.inscricoes_catequese.ja_crismado IS 'Indica se já recebeu a Confirmação.';
COMMENT ON COLUMN calendario.inscricoes_catequese.condicao_catecumenal IS 'CATECUMENO (Cân. 206) ou BATIZADO_EM_INICIACAO.';
COMMENT ON COLUMN calendario.inscricoes_catequese.paroquia_batismo IS 'Paróquia do Batismo prévio (quando externo).';
COMMENT ON COLUMN calendario.inscricoes_catequese.diocese_batismo IS 'Diocese do Batismo prévio.';
COMMENT ON COLUMN calendario.inscricoes_catequese.livro_batismo IS 'Livro do assento de Batismo.';
COMMENT ON COLUMN calendario.inscricoes_catequese.folha_batismo IS 'Folha do assento de Batismo.';
COMMENT ON COLUMN calendario.inscricoes_catequese.termo_batismo IS 'Termo do assento de Batismo.';
COMMENT ON COLUMN calendario.inscricoes_catequese.responsavel_fiel_id IS 'Fiel responsável legal opcional.';
COMMENT ON COLUMN calendario.inscricoes_catequese.responsavel_nome IS 'Nome do responsável legal de menor (AES-256-GCM).';
COMMENT ON COLUMN calendario.inscricoes_catequese.responsavel_cpf IS 'CPF do responsável legal de menor (AES-256-GCM).';
COMMENT ON COLUMN calendario.inscricoes_catequese.parentesco_responsavel IS 'Parentesco do responsável legal.';
COMMENT ON COLUMN calendario.inscricoes_catequese.consentimento_lgpd_aceito IS 'Aceite específico LGPD (Art. 11, I / Art. 14, § 1º).';
COMMENT ON COLUMN calendario.inscricoes_catequese.consentimento_data_hora_utc IS 'Timestamp UTC do aceite LGPD.';
COMMENT ON COLUMN calendario.inscricoes_catequese.necessidade_adaptacao_pedagogica IS 'Apoio pedagógico/acessibilidade sem diagnóstico clínico (Cân. 777, 4º, AES-256-GCM).';
COMMENT ON COLUMN calendario.inscricoes_catequese.observacao_acompanhamento IS 'Anotação pastoral de acompanhamento (AES-256-GCM).';
COMMENT ON COLUMN calendario.inscricoes_catequese.admissao_tardia IS 'Indica ingresso solicitado após início da turma.';
COMMENT ON COLUMN calendario.inscricoes_catequese.motivo_admissao_tardia IS 'Contexto da família para admissão tardia (AES-256-GCM).';
COMMENT ON COLUMN calendario.inscricoes_catequese.parecer_discernimento IS 'Registro do discernimento entre catequistas, coordenador, pároco e família (AES-256-GCM).';
COMMENT ON COLUMN calendario.inscricoes_catequese.discernimento_decidido_por IS 'Responsável que registrou a decisão de admissão tardia.';
COMMENT ON COLUMN calendario.inscricoes_catequese.discernimento_decidido_em_utc IS 'Data/hora UTC da decisão de discernimento.';
COMMENT ON COLUMN calendario.inscricoes_catequese.status IS 'FILA_ESPERA, INSCRITA, EM_DISCERNIMENTO_ADMISSAO_TARDIA, EM_CAMINHADA, PRONTO_CELEBRACAO, PRORROGAR_CAMINHADA, TRANSFERIDA_TURMA, CONCLUIDA ou DESLIGADA.';
COMMENT ON COLUMN calendario.inscricoes_catequese.criado_em_utc IS 'Data/hora UTC de criação.';
COMMENT ON COLUMN calendario.inscricoes_catequese.atualizado_em_utc IS 'Data/hora UTC de atualização.';
COMMENT ON COLUMN calendario.inscricoes_catequese.criado_por IS 'Ator criador.';
COMMENT ON COLUMN calendario.inscricoes_catequese.atualizado_por IS 'Ator atualizador.';

CREATE TABLE IF NOT EXISTS calendario.diario_bordo_catequese (
    id                               UUID PRIMARY KEY,
    turma_id                         UUID NOT NULL REFERENCES calendario.turmas_catequese (id) ON DELETE CASCADE,
    encontro_turma_id                UUID REFERENCES calendario.encontros_turma (id) ON DELETE SET NULL,
    data_atividade                   DATE NOT NULL,
    titulo_atividade                 VARCHAR(200) NOT NULL,
    resumo_atividades                TEXT NOT NULL,
    materiais_utilizados             TEXT,
    encaminhamentos_proximo_encontro TEXT,
    observacoes_pastorais            TEXT,
    conteudos_trabalhados_json       TEXT,
    criado_em_utc                    TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    atualizado_em_utc                TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    criado_por                       VARCHAR(128) NOT NULL DEFAULT 'sistema',
    atualizado_por                   VARCHAR(128) NOT NULL DEFAULT 'sistema'
);

CREATE INDEX IF NOT EXISTS idx_diario_bordo_turma_data
    ON calendario.diario_bordo_catequese (turma_id, data_atividade);

COMMENT ON TABLE calendario.diario_bordo_catequese IS 'Diário de bordo pedagógico-pastoral das atividades realizadas pela turma.';
COMMENT ON COLUMN calendario.diario_bordo_catequese.id IS 'Identificador único da entrada do diário.';
COMMENT ON COLUMN calendario.diario_bordo_catequese.turma_id IS 'Turma referente ao registro.';
COMMENT ON COLUMN calendario.diario_bordo_catequese.encontro_turma_id IS 'Item opcional da agenda da turma ao qual se refere.';
COMMENT ON COLUMN calendario.diario_bordo_catequese.data_atividade IS 'Data efetiva de realização da atividade.';
COMMENT ON COLUMN calendario.diario_bordo_catequese.titulo_atividade IS 'Título resumido da atividade realizada.';
COMMENT ON COLUMN calendario.diario_bordo_catequese.resumo_atividades IS 'Relato objetivo das dinâmicas, oração e partilha.';
COMMENT ON COLUMN calendario.diario_bordo_catequese.materiais_utilizados IS 'Materiais impressos ou recursos utilizados.';
COMMENT ON COLUMN calendario.diario_bordo_catequese.encaminhamentos_proximo_encontro IS 'Próximos passos e tarefas para a família.';
COMMENT ON COLUMN calendario.diario_bordo_catequese.observacoes_pastorais IS 'Observações pastorais restritas (AES-256-GCM; proibido foro interno/confissão — Cân. 983).';
COMMENT ON COLUMN calendario.diario_bordo_catequese.conteudos_trabalhados_json IS 'JSON com lista de conteúdos do itinerário e status (TRABALHADO/ADAPTADO/DISPENSADO).';
COMMENT ON COLUMN calendario.diario_bordo_catequese.criado_em_utc IS 'Data/hora UTC de criação.';
COMMENT ON COLUMN calendario.diario_bordo_catequese.atualizado_em_utc IS 'Data/hora UTC de atualização.';
COMMENT ON COLUMN calendario.diario_bordo_catequese.criado_por IS 'Ator criador.';
COMMENT ON COLUMN calendario.diario_bordo_catequese.atualizado_por IS 'Ator atualizador.';

CREATE TABLE IF NOT EXISTS calendario.presencas_encontro (
    id                UUID PRIMARY KEY,
    diario_bordo_id   UUID NOT NULL REFERENCES calendario.diario_bordo_catequese (id) ON DELETE CASCADE,
    inscricao_id      UUID NOT NULL REFERENCES calendario.inscricoes_catequese (id) ON DELETE CASCADE,
    status_presenca   VARCHAR(20) NOT NULL,
    criado_em_utc     TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    atualizado_em_utc TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    criado_por        VARCHAR(128) NOT NULL DEFAULT 'sistema',
    atualizado_por    VARCHAR(128) NOT NULL DEFAULT 'sistema',
    CONSTRAINT uq_presenca_diario_inscricao UNIQUE (diario_bordo_id, inscricao_id)
);

COMMENT ON TABLE calendario.presencas_encontro IS 'Chamada de presença pastoral por entrada do diário de bordo.';
COMMENT ON COLUMN calendario.presencas_encontro.id IS 'Identificador único da presença.';
COMMENT ON COLUMN calendario.presencas_encontro.diario_bordo_id IS 'Registro do diário de bordo.';
COMMENT ON COLUMN calendario.presencas_encontro.inscricao_id IS 'Inscrição do catequizando.';
COMMENT ON COLUMN calendario.presencas_encontro.status_presenca IS 'PRESENTE, AUSENTE ou JUSTIFICADA.';
COMMENT ON COLUMN calendario.presencas_encontro.criado_em_utc IS 'Data/hora UTC de criação.';
COMMENT ON COLUMN calendario.presencas_encontro.atualizado_em_utc IS 'Data/hora UTC de atualização.';
COMMENT ON COLUMN calendario.presencas_encontro.criado_por IS 'Ator criador.';
COMMENT ON COLUMN calendario.presencas_encontro.atualizado_por IS 'Ator atualizador.';

CREATE TABLE IF NOT EXISTS calendario.agendamentos_celebracao_catequese (
    id                     UUID PRIMARY KEY,
    turma_id               UUID NOT NULL REFERENCES calendario.turmas_catequese (id) ON DELETE CASCADE,
    tipo_celebracao        VARCHAR(50) NOT NULL,
    titulo                 VARCHAR(200) NOT NULL,
    data_hora_inicio_utc   TIMESTAMPTZ NOT NULL,
    data_hora_fim_utc      TIMESTAMPTZ NOT NULL,
    unidade_territorial_id UUID NOT NULL,
    local_id               UUID,
    ativo_ids_json         TEXT,
    ministro_clerigo_id    UUID,
    evento_calendario_id   UUID,
    observacoes_liturgicas TEXT,
    status                 VARCHAR(30) NOT NULL DEFAULT 'PLANEJADA',
    criado_em_utc          TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    atualizado_em_utc      TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    criado_por             VARCHAR(128) NOT NULL DEFAULT 'sistema',
    atualizado_por         VARCHAR(128) NOT NULL DEFAULT 'sistema'
);

CREATE INDEX IF NOT EXISTS idx_celebracoes_catequese_turma
    ON calendario.agendamentos_celebracao_catequese (turma_id, data_hora_inicio_utc);

COMMENT ON TABLE calendario.agendamentos_celebracao_catequese IS 'Agendamento de sacramentos e ritos catecumenais no decorrer das turmas.';
COMMENT ON COLUMN calendario.agendamentos_celebracao_catequese.id IS 'Identificador único da celebração agendada.';
COMMENT ON COLUMN calendario.agendamentos_celebracao_catequese.turma_id IS 'Turma vinculada.';
COMMENT ON COLUMN calendario.agendamentos_celebracao_catequese.tipo_celebracao IS 'BATISMO, PRIMEIRA_EUCARISTIA, CONFIRMACAO, CELEBRACAO_PENITENCIA_COMUNITARIA, RITO_ADMISSAO, ENTREGA_CREDO, ENTREGA_PAI_NOSSO, ESCRUTINIO ou ENVIO_MISTAGOGICO.';
COMMENT ON COLUMN calendario.agendamentos_celebracao_catequese.titulo IS 'Título da celebração ou rito.';
COMMENT ON COLUMN calendario.agendamentos_celebracao_catequese.data_hora_inicio_utc IS 'Início da celebração em UTC.';
COMMENT ON COLUMN calendario.agendamentos_celebracao_catequese.data_hora_fim_utc IS 'Término da celebração em UTC.';
COMMENT ON COLUMN calendario.agendamentos_celebracao_catequese.unidade_territorial_id IS 'Matriz ou comunidade da celebração.';
COMMENT ON COLUMN calendario.agendamentos_celebracao_catequese.local_id IS 'Local/igreja reservado.';
COMMENT ON COLUMN calendario.agendamentos_celebracao_catequese.ativo_ids_json IS 'Lista JSON de IDs de ativos patrimoniais reservados via calendário.';
COMMENT ON COLUMN calendario.agendamentos_celebracao_catequese.ministro_clerigo_id IS 'Clérigo presidente da celebração (Bispo/Presbítero para Crisma — Cân. 882).';
COMMENT ON COLUMN calendario.agendamentos_celebracao_catequese.evento_calendario_id IS 'Evento oficial sincronizado no módulo calendário.';
COMMENT ON COLUMN calendario.agendamentos_celebracao_catequese.observacoes_liturgicas IS 'Observações litúrgicas e preparatórias.';
COMMENT ON COLUMN calendario.agendamentos_celebracao_catequese.status IS 'PLANEJADA, CONFIRMADA, REALIZADA ou CANCELADA.';
COMMENT ON COLUMN calendario.agendamentos_celebracao_catequese.criado_em_utc IS 'Data/hora UTC de criação.';
COMMENT ON COLUMN calendario.agendamentos_celebracao_catequese.atualizado_em_utc IS 'Data/hora UTC de atualização.';
COMMENT ON COLUMN calendario.agendamentos_celebracao_catequese.criado_por IS 'Ator criador.';
COMMENT ON COLUMN calendario.agendamentos_celebracao_catequese.atualizado_por IS 'Ator atualizador.';

CREATE TABLE IF NOT EXISTS calendario.participantes_celebracao_catequese (
    id                       UUID PRIMARY KEY,
    agendamento_id           UUID NOT NULL REFERENCES calendario.agendamentos_celebracao_catequese (id) ON DELETE CASCADE,
    inscricao_id             UUID NOT NULL REFERENCES calendario.inscricoes_catequese (id) ON DELETE CASCADE,
    padrinho_nome            VARCHAR(512),
    padrinho_confirmado      BOOLEAN NOT NULL DEFAULT FALSE,
    presente_na_celebracao   BOOLEAN NOT NULL DEFAULT FALSE,
    assento_sacramental_id   UUID,
    criado_em_utc            TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    atualizado_em_utc        TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    criado_por               VARCHAR(128) NOT NULL DEFAULT 'sistema',
    atualizado_por           VARCHAR(128) NOT NULL DEFAULT 'sistema',
    CONSTRAINT uq_participante_celebracao UNIQUE (agendamento_id, inscricao_id)
);

COMMENT ON TABLE calendario.participantes_celebracao_catequese IS 'Catequizandos participantes de cada celebração/rito agendado na turma.';
COMMENT ON COLUMN calendario.participantes_celebracao_catequese.id IS 'Identificador único da participação.';
COMMENT ON COLUMN calendario.participantes_celebracao_catequese.agendamento_id IS 'Agendamento da celebração.';
COMMENT ON COLUMN calendario.participantes_celebracao_catequese.inscricao_id IS 'Inscrição do catequizando.';
COMMENT ON COLUMN calendario.participantes_celebracao_catequese.padrinho_nome IS 'Nome do padrinho/madrinha (AES-256-GCM).';
COMMENT ON COLUMN calendario.participantes_celebracao_catequese.padrinho_confirmado IS 'Indica conferência de requisitos canônicos do padrinho (Cân. 874/893).';
COMMENT ON COLUMN calendario.participantes_celebracao_catequese.presente_na_celebracao IS 'Confirmação de participação na celebração.';
COMMENT ON COLUMN calendario.participantes_celebracao_catequese.assento_sacramental_id IS 'Rascunho/assento criado no módulo sacramento para Batismo ou Confirmação.';
COMMENT ON COLUMN calendario.participantes_celebracao_catequese.criado_em_utc IS 'Data/hora UTC de criação.';
COMMENT ON COLUMN calendario.participantes_celebracao_catequese.atualizado_em_utc IS 'Data/hora UTC de atualização.';
COMMENT ON COLUMN calendario.participantes_celebracao_catequese.criado_por IS 'Ator criador.';
COMMENT ON COLUMN calendario.participantes_celebracao_catequese.atualizado_por IS 'Ator atualizador.';
