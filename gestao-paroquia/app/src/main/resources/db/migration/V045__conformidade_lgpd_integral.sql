-- V045: Conformidade integral LGPD (Lei 13.709/2018) e Res. CD/ANPD 15/2024
-- 1) Alargamento de colunas para AES-256-GCM (VARCHAR(512))
-- 2) Inventário persistido das operações de tratamento (ROPA - Art. 37)
-- 3) Relatórios de Impacto à Proteção de Dados (RIPD - Art. 38)
-- 4) Expansão de incidentes_seguranca para prazo complementar de 20 dias úteis (Res. ANPD 15/2024)

ALTER TABLE calendario.fieis ALTER COLUMN ip_consentimento TYPE VARCHAR(512);
ALTER TABLE calendario.fieis ALTER COLUMN responsavel_menor_cpf TYPE VARCHAR(512);
ALTER TABLE calendario.clerigos ALTER COLUMN ip_consentimento TYPE VARCHAR(512);
ALTER TABLE calendario.dizimistas ALTER COLUMN nome_para_intencao TYPE VARCHAR(512);
ALTER TABLE calendario.dizimistas
    ALTER COLUMN data_aniversario_matrimonio TYPE VARCHAR(512)
    USING CASE
        WHEN data_aniversario_matrimonio IS NULL THEN NULL
        ELSE to_char(data_aniversario_matrimonio, 'YYYY-MM-DD')
    END;
ALTER TABLE calendario.sorteios_dizimo ALTER COLUMN nome_ganhador_exibicao TYPE VARCHAR(512);

COMMENT ON COLUMN calendario.fieis.ip_consentimento IS
    'IP do titular no ato do consentimento, cifrado em repouso (AES-256-GCM).';
COMMENT ON COLUMN calendario.fieis.responsavel_menor_cpf IS
    'CPF do responsável legal do menor (Art. 14 LGPD), cifrado em repouso (AES-256-GCM).';
COMMENT ON COLUMN calendario.clerigos.ip_consentimento IS
    'IP do clérigo no ato do consentimento, cifrado em repouso (AES-256-GCM).';
COMMENT ON COLUMN calendario.dizimistas.nome_para_intencao IS
    'Nome opcional para intenção litúrgica de aniversário, cifrado em repouso (AES-256-GCM).';
COMMENT ON COLUMN calendario.dizimistas.data_aniversario_matrimonio IS
    'Data comemorativa de matrimônio (ISO-8601 cifrada em AES-256-GCM).';
COMMENT ON COLUMN calendario.sorteios_dizimo.nome_ganhador_exibicao IS
    'Nome de exibição do ganhador do sorteio, cifrado em repouso (AES-256-GCM).';

-- Tabela ROPA (Art. 37 LGPD)
CREATE TABLE IF NOT EXISTS calendario.ropa_operacoes (
    id                  UUID PRIMARY KEY,
    codigo              VARCHAR(64) NOT NULL UNIQUE,
    processo            VARCHAR(200) NOT NULL,
    finalidade          TEXT NOT NULL,
    base_legal          VARCHAR(300) NOT NULL,
    categoria_dados     TEXT NOT NULL,
    categoria_titulares VARCHAR(200) NOT NULL,
    compartilhamento    VARCHAR(300) NOT NULL,
    prazo_guarda        VARCHAR(200) NOT NULL,
    medidas_seguranca   TEXT NOT NULL,
    ativo               BOOLEAN NOT NULL DEFAULT TRUE,
    criado_em_utc       TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    atualizado_em_utc   TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    criado_por          VARCHAR(128) NOT NULL DEFAULT 'sistema',
    atualizado_por      VARCHAR(128) NOT NULL DEFAULT 'sistema'
);

COMMENT ON TABLE calendario.ropa_operacoes IS
    'Registro das Operações de Tratamento de Dados Pessoais (ROPA - Art. 37 da LGPD).';
COMMENT ON COLUMN calendario.ropa_operacoes.id IS 'Identificador único da operação ROPA.';
COMMENT ON COLUMN calendario.ropa_operacoes.codigo IS 'Código estável e único da operação para referência e seed idempotente.';
COMMENT ON COLUMN calendario.ropa_operacoes.processo IS 'Nome do processo pastoral ou administrativo.';
COMMENT ON COLUMN calendario.ropa_operacoes.finalidade IS 'Finalidade legítima e específica do tratamento.';
COMMENT ON COLUMN calendario.ropa_operacoes.base_legal IS 'Base legal aplicável segundo LGPD e normas canônicas.';
COMMENT ON COLUMN calendario.ropa_operacoes.categoria_dados IS 'Categorias de dados pessoais e sensíveis tratados.';
COMMENT ON COLUMN calendario.ropa_operacoes.categoria_titulares IS 'Categorias de titulares (fiéis, menores, clérigos, agentes).';
COMMENT ON COLUMN calendario.ropa_operacoes.compartilhamento IS 'Entidades com as quais há compartilhamento institucional.';
COMMENT ON COLUMN calendario.ropa_operacoes.prazo_guarda IS 'Prazo de retenção e critério de eliminação/anonimização.';
COMMENT ON COLUMN calendario.ropa_operacoes.medidas_seguranca IS 'Controles técnicos e administrativos efetivamente implantados.';
COMMENT ON COLUMN calendario.ropa_operacoes.ativo IS 'Indica se a operação permanece ativa no inventário.';
COMMENT ON COLUMN calendario.ropa_operacoes.criado_em_utc IS 'Timestamp UTC de criação do registro.';
COMMENT ON COLUMN calendario.ropa_operacoes.atualizado_em_utc IS 'Timestamp UTC da última atualização.';
COMMENT ON COLUMN calendario.ropa_operacoes.criado_por IS 'Identificador do ator criador.';
COMMENT ON COLUMN calendario.ropa_operacoes.atualizado_por IS 'Identificador do ator que realizou a última alteração.';

INSERT INTO calendario.ropa_operacoes (
    id, codigo, processo, finalidade, base_legal, categoria_dados, categoria_titulares,
    compartilhamento, prazo_guarda, medidas_seguranca, ativo, criado_por, atualizado_por
) VALUES
(
    '00000000-0000-4000-8000-000000004501',
    'ROPA-SACRAMENTOS',
    'Assentos Sacramentais (Batismo, Crisma, Matrimônio, Ordem)',
    'Registro, fé pública eclesiástica e conservação histórica dos sacramentos celebrados.',
    'Consentimento (Art. 11, I / Art. 14, § 1º), liberdade religiosa (CF Art. 5º, VI) e guarda histórica (Art. 16, I / Cân. 535).',
    'Nome civil, filiação, data de nascimento, padrinhos, cônjuge, testemunhas e notas marginais.',
    'Fiéis, crianças/adolescentes e clérigos',
    'Cúria Diocesana e Tribunal Eclesiástico quando canonicamente exigido.',
    'Perpétua nos livros tombo paroquiais (Art. 16, I / Cân. 535).',
    'Acesso autenticado restrito, visibilidade reservada (Cân. 1133), trilha imutável e vedação de exclusão física.',
    TRUE, 'flyway-v045', 'flyway-v045'
),
(
    '00000000-0000-4000-8000-000000004502',
    'ROPA-DIZIMO',
    'Pastoral do Dízimo e Devoluções Comunitárias',
    'Gestão de contribuições voluntárias, prestação de contas agregada e intenções litúrgicas opcionais.',
    'Consentimento destacado (Art. 11, I LGPD) e obrigação legal/fiscal contábil (Art. 7º, II e Art. 16, I).',
    'Código do dizimista, comunidade, valores devolvidos, opt-ins opcionais, nome para intenção e aniversário de matrimônio.',
    'Fiéis dizimistas adultos',
    'Não compartilhado com terceiros; prestação comunitária exclusivamente agregada e anônima (Cân. 1287 § 2º).',
    '5 anos para registros contábeis/fiscais; anonimização imediata dos identificadores na eliminação do fiel.',
    'Cifragem AES-256-GCM de intenção/data/ganhador, RBAC/ABAC estrito, sem exclusão física de devoluções e logs sem PII.',
    TRUE, 'flyway-v045', 'flyway-v045'
),
(
    '00000000-0000-4000-8000-000000004503',
    'ROPA-FIEIS-CATEQUESE',
    'Cadastro Civil de Fiéis, Dependentes e Catequese',
    'Acolhimento pastoral, organização comunitária e preparação sacramental de adultos e menores.',
    'Consentimento do titular (Art. 11, I) e dos pais/responsável legal para menores de 18 anos (Art. 14, § 1º).',
    'Nome, CPF/RNE, RG, data de nascimento, endereço, telefone, e-mail, dependentes e dados do responsável legal.',
    'Fiéis e menores acompanhados por responsáveis legais',
    'Restrito às lideranças pastorais autorizadas conforme matriz de visão mínima (COMPLETA/CONTATO/NOME).',
    'Até 2 anos após inativação ou anonimização imediata sob demanda via DPO.',
    'AES-256-GCM em repouso, índice cego HMAC-SHA256 para CPF, validação obrigatória de responsável legal e trilha append-only.',
    TRUE, 'flyway-v045', 'flyway-v045'
),
(
    '00000000-0000-4000-8000-000000004504',
    'ROPA-CLERO',
    'Cadastro Canônico e Gestão do Clero',
    'Registro civil e eclesiástico de presbíteros, diáconos e encargos paroquiais.',
    'Consentimento e interesse institucional religioso (Art. 11, I) e conservação histórica (Art. 16, I / Cân. 535).',
    'Nome civil, nome eclesiástico, CPF, endereço, contatos, ordenações e encargos.',
    'Clérigos em exercício e inativos',
    'Cúria Diocesana; diretório interno exibe apenas dados institucionais sem PII.',
    '5 anos após inativação para PII civil; dados canônicos de ordenação e provisão preservados.',
    'Paridade estrita com fiéis (vedado ao ADMIN técnico), AES-256-GCM, portabilidade e preferências próprias.',
    TRUE, 'flyway-v045', 'flyway-v045'
),
(
    '00000000-0000-4000-8000-000000004505',
    'ROPA-MEMBROS-IDONEIDADE',
    'Vínculos Pastorais, Mandatos e Idoneidade de Agentes',
    'Organização de pastorais, movimentos e verificação de formação e proteção de menores.',
    'Consentimento (Art. 11, I) e proteção de crianças e adolescentes (Art. 14).',
    'Vínculo organizacional, papel, período de mandato e datas de ateste de idoneidade.',
    'Agentes pastorais e voluntários',
    'Consulta restrita a gestores globais e membros vinculados à própria organização (ABAC).',
    'Enquanto vigorar o vínculo e histórico institucional necessário.',
    'Proteção contra IDOR, ocultação de pendências de idoneidade para não-gestores e auditoria de leitura.',
    TRUE, 'flyway-v045', 'flyway-v045'
),
(
    '00000000-0000-4000-8000-000000004506',
    'ROPA-CONSELHOS-ATAS',
    'Conselhos Paroquiais (CPP/CAE) e Atas',
    'Deliberação consultiva, transparência comunitária e registro histórico de reuniões.',
    'Execução de estatuto paroquial e normas canônicas (Cân. 536–537).',
    'Participantes, pautas, pareceres e registro de presença em atas.',
    'Conselheiros pastorais, econômicos e clero',
    'Acesso restrito a membros dos conselhos e governo paroquial.',
    'Guarda institucional histórica em arquivo paroquial.',
    'Controle de acesso RBAC, imutabilidade de atas homologadas e segregação de perfis.',
    TRUE, 'flyway-v045', 'flyway-v045'
),
(
    '00000000-0000-4000-8000-000000004507',
    'ROPA-IAM-AUDITORIA',
    'Autenticação, Controle de Sessão e Auditoria de Segurança',
    'Garantir acesso seguro, rastreabilidade de operações e prevenção contra abusos.',
    'Prevenção à fraude e segurança do sistema (Art. 7º, II e Art. 46 LGPD).',
    'Nome de usuário, hash de senha, papéis atribuídos e registros técnicos de auditoria sem PII civil.',
    'Usuários autenticados e solicitantes públicos',
    'Não compartilhado com terceiros.',
    'Logs técnicos com retenção limitada e sem conteúdo pessoal identificável.',
    'Sessão JSESSIONID HttpOnly/SameSite=Lax (30 min), rate limit por IP, hash forte de senhas e PII Zero em logs.',
    TRUE, 'flyway-v045', 'flyway-v045'
),
(
    '00000000-0000-4000-8000-000000004508',
    'ROPA-DSAR-DPO',
    'Atendimento a Titulares (DSAR), Consentimento e Incidentes',
    'Cumprir direitos do Art. 18, registrar provas de consentimento e gerir incidentes (Art. 48).',
    'Obrigação legal regulatória (Arts. 8º, 18, 19, 37, 38, 41 e 48 LGPD).',
    'Protocolo, nome, e-mail, CPF, mensagem, resposta do DPO e trilha de consentimento.',
    'Fiéis, clérigos e titulares requerentes',
    'ANPD em caso de incidente com risco relevante ou requisição oficial.',
    'Trilha técnica preservada com PII anonimizada ao término; protocolos DSAR protegidos por cifra.',
    'AES-256-GCM em todos os campos de PII e texto, rate limit público, OTP de uso único e trigger append-only.',
    TRUE, 'flyway-v045', 'flyway-v045'
),
(
    '00000000-0000-4000-8000-000000004509',
    'ROPA-COMUNICACAO-PASTORAL',
    'Comunicação Pastoral, Uso de Imagem e Aniversariantes',
    'Divulgação comunitária opcional de celebrações, imagens litúrgicas e intenções de aniversário.',
    'Consentimento livre, específico e revogável (Art. 7º, I e Art. 11, I LGPD).',
    'Autorização de imagem/voz, autorização de divulgação de dia/mês de aniversário e nome litúrgico.',
    'Fiéis, clérigos e dizimistas opt-in',
    'Canais comunitários oficiais da paróquia quando expressamente autorizado.',
    'Até a revogação pelo titular via portal ou painel Meu Perfil / Meu Dízimo.',
    'Switches independentes por finalidade, sincronização automática com Dízimo ao revogar consentimento.',
    TRUE, 'flyway-v045', 'flyway-v045'
)
ON CONFLICT (codigo) DO NOTHING;

-- Tabela RIPD (Art. 38 LGPD)
CREATE TABLE IF NOT EXISTS calendario.ripd_avaliacoes (
    id                         UUID PRIMARY KEY,
    codigo                     VARCHAR(64) NOT NULL UNIQUE,
    titulo                     VARCHAR(200) NOT NULL,
    processo_relacionado       VARCHAR(200) NOT NULL,
    dados_sensiveis_envolvidos TEXT NOT NULL,
    envolve_menores            BOOLEAN NOT NULL DEFAULT FALSE,
    nivel_risco                VARCHAR(20) NOT NULL,
    riscos_identificados       TEXT NOT NULL,
    medidas_mitigacao          TEXT NOT NULL,
    parecer_dpo                TEXT,
    status                     VARCHAR(30) NOT NULL DEFAULT 'RASCUNHO',
    revisado_em_utc            TIMESTAMPTZ,
    criado_em_utc              TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    atualizado_em_utc          TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    criado_por                 VARCHAR(128) NOT NULL DEFAULT 'sistema',
    atualizado_por             VARCHAR(128) NOT NULL DEFAULT 'sistema'
);

COMMENT ON TABLE calendario.ripd_avaliacoes IS
    'Relatórios de Impacto à Proteção de Dados Pessoais (RIPD - Art. 38 da LGPD).';
COMMENT ON COLUMN calendario.ripd_avaliacoes.id IS 'Identificador único da avaliação RIPD.';
COMMENT ON COLUMN calendario.ripd_avaliacoes.codigo IS 'Código estável e único do RIPD.';
COMMENT ON COLUMN calendario.ripd_avaliacoes.titulo IS 'Título descritivo do RIPD.';
COMMENT ON COLUMN calendario.ripd_avaliacoes.processo_relacionado IS 'Processo pastoral/sistema avaliado.';
COMMENT ON COLUMN calendario.ripd_avaliacoes.dados_sensiveis_envolvidos IS 'Descrição dos dados sensíveis tratados.';
COMMENT ON COLUMN calendario.ripd_avaliacoes.envolve_menores IS 'Indica envolvimento de crianças ou adolescentes (Art. 14).';
COMMENT ON COLUMN calendario.ripd_avaliacoes.nivel_risco IS 'Classificação de risco residual: BAIXO, MEDIO, ALTO.';
COMMENT ON COLUMN calendario.ripd_avaliacoes.riscos_identificados IS 'Riscos mapeados às liberdades e direitos dos titulares.';
COMMENT ON COLUMN calendario.ripd_avaliacoes.medidas_mitigacao IS 'Salvaguardas técnicas e organizacionais adotadas.';
COMMENT ON COLUMN calendario.ripd_avaliacoes.parecer_dpo IS 'Parecer técnico e conclusivo do Encarregado (DPO).';
COMMENT ON COLUMN calendario.ripd_avaliacoes.status IS 'Estado da revisão: RASCUNHO, EM_REVISAO, APROVADO.';
COMMENT ON COLUMN calendario.ripd_avaliacoes.revisado_em_utc IS 'Timestamp UTC da última revisão formal.';
COMMENT ON COLUMN calendario.ripd_avaliacoes.criado_em_utc IS 'Timestamp UTC de criação do registro.';
COMMENT ON COLUMN calendario.ripd_avaliacoes.atualizado_em_utc IS 'Timestamp UTC da última atualização.';
COMMENT ON COLUMN calendario.ripd_avaliacoes.criado_por IS 'Identificador do ator criador.';
COMMENT ON COLUMN calendario.ripd_avaliacoes.atualizado_por IS 'Identificador do ator que realizou a última alteração.';

INSERT INTO calendario.ripd_avaliacoes (
    id, codigo, titulo, processo_relacionado, dados_sensiveis_envolvidos, envolve_menores,
    nivel_risco, riscos_identificados, medidas_mitigacao, parecer_dpo, status, criado_por, atualizado_por
) VALUES
(
    '00000000-0000-4000-8000-000000004601',
    'RIPD-SACRAMENTOS-MENORES',
    'RIPD — Assentos Sacramentais e Registros de Menores',
    'Assentos Sacramentais (Batismo, Crisma, Matrimônio, Ordem)',
    'Convicção religiosa, filiação, testemunhas, dados de crianças e adolescentes.',
    TRUE,
    'ALTO',
    'Exposição indevida de origem familiar, condição de menor ou registros reservados (Cân. 1133) e retenção perpétua.',
    'Segregação de visibilidade PAROQUIAL/RESERVADO, acesso exclusivo ao Bispo/Pároco em casos reservados, exclusão lógica proibida e auditoria de leitura.',
    'Risco residual controlado diante da finalidade histórica e canônica com controles estritos de acesso.',
    'EM_REVISAO', 'flyway-v045', 'flyway-v045'
),
(
    '00000000-0000-4000-8000-000000004602',
    'RIPD-DIZIMO-SENSIVEL',
    'RIPD — Pastoral do Dízimo (Dados Religiosos e Financeiros)',
    'Pastoral do Dízimo e Devoluções Comunitárias',
    'Associação religiosa combinada com histórico financeiro individual e datas comemorativas.',
    FALSE,
    'ALTO',
    'Constrangimento comunitário por exposição de adimplência/valores ou manutenção de opt-in após revogação de consentimento.',
    'Relatório público exclusivamente agregado/anônimo (Cân. 1287 § 2º), cifragem AES-256-GCM de intenção/data/ganhador, sincronização automática na revogação do portal e preferências em Meu Dízimo.',
    'Risco mitigado por segregação de DTOs, minimização e revogação autônoma pelo titular.',
    'EM_REVISAO', 'flyway-v045', 'flyway-v045'
),
(
    '00000000-0000-4000-8000-000000004603',
    'RIPD-CATEQUESE-DEPENDENTES',
    'RIPD — Cadastro de Dependentes e Catequese Infantil',
    'Cadastro Civil de Fiéis, Dependentes e Catequese',
    'Dados de crianças e adolescentes e identificação de pais/responsáveis legais.',
    TRUE,
    'MEDIO',
    'Coleta sem autorização válida de responsável legal ou retenção excessiva após saída do titular.',
    'Validação obrigatória de nome e CPF estrito do responsável legal na Secretaria e no Portal (Art. 14, § 1º), cifragem AES-256-GCM e exclusão automática de dependentes na anonimização do responsável.',
    'Controles preventivos implementados e auditáveis em trilha imutável.',
    'EM_REVISAO', 'flyway-v045', 'flyway-v045'
)
ON CONFLICT (codigo) DO NOTHING;

-- Expansão de incidentes_seguranca (Res. CD/ANPD nº 15/2024)
ALTER TABLE calendario.incidentes_seguranca
    ADD COLUMN IF NOT EXISTS prazo_complementar_anpd_utc TIMESTAMPTZ,
    ADD COLUMN IF NOT EXISTS comunicacao_complementar_em_utc TIMESTAMPTZ,
    ADD COLUMN IF NOT EXISTS risco_relevante_avaliado BOOLEAN NOT NULL DEFAULT TRUE;

COMMENT ON COLUMN calendario.incidentes_seguranca.prazo_complementar_anpd_utc IS
    'Prazo limite para comunicação complementar à ANPD (20 dias úteis após comunicação inicial/detecção - Res. ANPD 15/2024).';
COMMENT ON COLUMN calendario.incidentes_seguranca.comunicacao_complementar_em_utc IS
    'Data e hora UTC do envio da comunicação complementar à ANPD.';
COMMENT ON COLUMN calendario.incidentes_seguranca.risco_relevante_avaliado IS
    'Indica se foi realizada avaliação formal de risco ou dano relevante aos titulares.';
