# Regras de Negócio e Fluxos: Módulo Sacramentos (`sacramento`)

O módulo de Sacramentos escritura os assentos de Batismo, Confirmação, Matrimônio e Ordem Sacra, que conferem fé pública perante o ordenamento canônico (Cân. 535 §1) e produzem efeitos perpétuos.

---

## 1. Visão Geral e Propósito
Manter o livro de assentos da paróquia com natureza jurídica e probatória, separando a escrituração preparatória (Secretaria) da fé pública (Pároco). O Assento de Batismo é o registro-mestre da pessoa na Igreja (Cân. 535 §2): eventos que alteram o estado canônico entram como averbações marginais.

- **Penitência jamais é registrada** (Cân. 983): não existe tipo, tabela nem endpoint.
- **Primeira Eucaristia** não consta entre os livros obrigatórios do Cân. 535 §1, mas este módulo admite o seu **livro facultativo** (`PRIMEIRA_EUCARISTIA`, papel `COMUNGANTE`), previsto como "outros livros" conforme a Conferência Episcopal ou o Bispo diocesano. Os requisitos são mínimos (um comungante e ministro celebrante Bispo, Presbítero ou Diácono, Cân. 910): sem referência de batismo nem padrinhos. A ausência do assento nunca bloqueia a catequese, que dispõe de confirmação manual no cadastro do fiel.

---

## 2. Agregados, Entidades e Value Objects Principais
- **`AssentoSacramental` (Raiz de Agregado):** identificado por `AssentoSacramentalId`. Contém `TipoSacramento` (`BATISMO`, `CONFIRMACAO`, `PRIMEIRA_EUCARISTIA`, `MATRIMONIO`, `ORDEM`), `StatusAssento` (`DRAFT`, `SEALED`, `CANCELADO`), `Visibilidade` (`COMUM`, `RESERVADO`), data de lavratura, `TeorAssento`, ressalvas, averbações e notificações canônicas.
- **`TeorAssento`:** conteúdo documental somente-leitura após selar: `ReferenciaLivro` (livro, folha, termo), paróquia custodiante, data/hora e local da celebração, participantes, dados específicos do sacramento e marca de dado sensível.
- **`Participante`:** snapshot textual da pessoa no dia da celebração (`nomeHistorico`, documento cifrado em repouso, local de nascimento, condição canônica) mais ponteiros opcionais `fielId` / `clerigoId`.
- **`Averbacao`:** nota marginal append-only do Batismo (`PENDENTE_HOMOLOGACAO` → `HOMOLOGADA`).
- **`Ressalva`:** retificação material atestada pelo Pároco; acrescenta-se ao termo sem sobrescrevê-lo.
- **`NotificacaoCanonica`:** comunicação ao pároco do local de batismo (Cânn. 895, 1054, 1122).
- **`HistoricoEntrada`:** linha da trilha estrita do assento.
- **Policies (`domain/policy`, stateless e zero-I/O):** `BatismoRequisitosPolicy`, `ConfirmacaoRequisitosPolicy`, `MatrimonioRequisitosPolicy`, `OrdemRequisitosPolicy` (Strategy por tipo) e `AlcadaSacramentalPolicy` (matriz de papéis).

---

## 3. Regras de Negócio Invariantes

### RN-SAC-01: Ciclo de Vida e Imutabilidade do Teor
- Todo assento nasce `DRAFT` com edição livre. A homologação pelo Pároco o transforma em `SEALED`; o teor passa a ser somente-leitura e qualquer edição responde `409`.
- Correções após a selagem são ressalvas (`RN-SAC-06`), nunca sobrescrita de colunas.

### RN-SAC-02: Desacoplamento Cadastral e Associação Tardia (Late Binding)
- O cadastro de Fiel ou Clérigo **não é pré-requisito** para lavrar o assento.
- Vincular é ação restrita a Secretaria e Pároco e é feita **exclusivamente a partir do registro do sacramento**, nunca pelas fichas de Fiel e Clérigo. O pedido informa o **tipo de participação** (padrinho, testemunha, ministro celebrante etc.), que deve coincidir com o papel da posição escolhida no termo; fiéis ocupam posições leigas e clérigos, posições ministeriais. O vínculo do **Pároco vale de imediato**; o da **Secretaria nasce pendente** e só passa a valer quando o Pároco o aprova **na tela de Aprovações**. Rejeitar remove o ponteiro e preserva o texto lavrado. Participante com vínculo (aprovado ou pendente) não aceita outro: é preciso desvincular antes.
- Desvincular, aprovar e rejeitar são atos privativos do Pároco. A edição de rascunho pela Secretaria não remove nem troca um vínculo existente.
- Cada participante grava em texto o que foi atestado na celebração. `fielId` (leigos) e `clerigoId` (ministros, ordenado, bispo ordenante) são opcionais; o vínculo pode ser criado ou removido a qualquer tempo, inclusive em termo selado, e **nunca altera o snapshot textual**.
- Ao informar o cadastro na lavratura com nome em branco, o snapshot do nome é preenchido a partir dele.

### RN-SAC-03: Requisitos Canônicos na Homologação
O ator competente só sela o termo quando a policy do sacramento não aponta pendências; todas são devolvidas juntas (`422`).
- **Universais:** livro, folha e termo; paróquia custodiante; local; data e hora da celebração. A combinação livro/folha/termo é única por sacramento entre assentos não cancelados.
- **Batismo (Cânn. 861 §2, 873–874, 877–878 e Legislação Complementar da CNBB):** exatamente um batizando com local de nascimento; certidão de nascimento civil opcional; ministro celebrante (`BISPO`, `PRESBITERO`, `DIACONO` ou `MINISTRO_EXTRAORDINARIO`, em emergência/impedimento); filiação conforme `estadoFiliacao` — `MATRIMONIAL` (pai e mãe, salvo `filiacaoJustificativa`), `NAO_CASADOS` (mãe obrigatória; pai somente com documento autêntico ou declaração perante o pároco, Cân. 877 §2) ou `ADOTIVA` (adotantes obrigatórios, admitindo pais naturais opcionais conforme registro civil); no máximo um padrinho e uma madrinha.
- **Padrinhos (Cân. 874):** católico, crismado e com ao menos 16 anos. Cristão não católico consta apenas como testemunha.
- **Confirmação (Cânn. 882–884, 893, 895–896):** exatamente um crismando; nome de ao menos um dos pais (Cân. 895); referência completa ao assento de batismo (paróquia, diocese, livro, folha, termo); no máximo um padrinho; ministro da crisma exclusivamente `BISPO` ou `PRESBITERO` (diácono não administra a Confirmação).
- **Primeira Eucaristia (livro facultativo, Cân. 535 §1 e 910):** exatamente um comungante e ministro celebrante (`BISPO`, `PRESBITERO` ou `DIACONO`); sem referência de batismo, padrinhos nem campos específicos.
- **Matrimônio (Cânn. 1112, 1121–1123):** dois cônjuges; ao menos duas testemunhas; ministro assistente (`BISPO`, `PRESBITERO`, `DIACONO` ou `LEIGO_DELEGADO`); número do processo de habilitação; campos opcionais de delegação e dispensas canônicas.
- **Ordem (Cânn. 1053–1054):** um ordenado; bispo ordenante; grau (`DIACONATO_PERMANENTE`, `DIACONATO_TRANSITORIO` ou `PRESBITERADO`); diocese ou congregação de incardinação. O livro de ordenações pertence à Cúria Diocesana (competência exclusiva do `BISPO_DIOCESANO`); à paróquia de batismo cabe averbar a notificação recebida.

### RN-SAC-04: Alçadas (Cânn. 535, 397, 1053 §1 e 1133)
| Operação | Secretaria | Pároco | Bispo Diocesano | Admin |
| :--- | :---: | :---: | :---: | :---: |
| Ler / listar livros paroquiais comuns (`BATISMO`, `CONFIRMACAO`, `PRIMEIRA_EUCARISTIA`, `MATRIMONIO`) | sim | sim | sim | não |
| Lavrar e editar rascunho, digitar averbação, registrar notificação, emitir certidão (comum) | sim | sim | não | não |
| Vincular a fiel/clérigo (comum) | propõe (pendente) | sim (direto) | não | não |
| Aprovar ou rejeitar vínculo proposto, desvincular (comum) | não | sim | não | não |
| Homologar assento e averbação, retificar, cancelar (comum) | não | sim | não | não |
| Consultar trilha de auditoria (comum) | não | sim | sim (Cân. 397) | não |
| Livro de `ORDEM` (Cúria, Cân. 1053) e `RESERVADO` (Matrimônio secreto, Cân. 1133) | não | não | sim (exclusivo) | não |
| Excluir fisicamente | proibido | proibido | proibido | proibido |

- `ADMIN` nunca atua sobre atos de fé pública (RN-IAM-04).
- Não existe verbo `DELETE`; triggers do banco vedam exclusão em todas as tabelas do livro e alteração de ressalvas e histórico.
- Vínculo tardio de `MINISTRO_EXTRAORDINARIO` ou `LEIGO_DELEGADO` aponta para cadastro de `Fiel`; ministros ordenados apontam para `Clerigo`.

### RN-SAC-05: Averbações e Notificações
- Averbação só existe no assento de Batismo **homologado**. A secretaria digita (`PENDENTE_HOMOLOGACAO`); somente o Pároco homologa. Não há edição nem remoção.
- Eventos averbáveis: `CONFIRMACAO`, `MATRIMONIO`, `ORDEM`, `VOTOS_PERPETUOS`, `ADOCAO`, `MUDANCA_RITO` (Cân. 112), `NULIDADE`, `DISSOLUCAO_MATRIMONIO` (Cân. 1706) e `ANOTACAO_DISCIPLINAR`. Averbação marcada como reservada não aparece em certidão simples.
- Notificação canônica é registrada em Confirmação, Matrimônio (comum) e Ordem homologados; o Batismo (assento de origem) e o Matrimônio secreto (`RESERVADO`, Cân. 1133) não emitem notificação.

### RN-SAC-06: Retificação e Cancelamento
- Retificação material exige assento `SEALED`, campo, valor correto e justificativa; gera `Ressalva` atestada pelo Pároco (ou Bispo Diocesano na Cúria/Arquivo Secreto) e preserva o teor original.
- Cancelamento (duplicidade ou erro formal grave) exige motivo, é privativo da autoridade competente e mantém o termo no livro como `CANCELADO`, liberando livro/folha/termo.

### RN-SAC-07: Arquivo Secreto da Cúria (Matrimônio Secreto, Cânn. 1130–1133)
- A visibilidade `RESERVADO` é definida apenas na lavratura, aplica-se exclusivamente a `MATRIMONIO` e não muda.
- Assento `RESERVADO` (Cân. 1133) e livro de `ORDEM` (Cân. 1053 §1) pertencem à competência exclusiva do **`BISPO_DIOCESANO`**. Para Secretaria e Pároco eles não existem: leitura devolve `404`, listagens os omitem e a visão por vínculo não os retorna.

### RN-SAC-08: Trilha de Auditoria Estrita (Cân. 535 §4)
- Toda mutação grava, na mesma transação, uma linha append-only em `assento_historico`: assento, ação, usuário, perfil, endereço IP, estado anterior e posterior serializados e instante UTC.
- O log global recebe apenas identificadores opacos; nomes e documentos nunca vão para logs (PII zero).
- A trilha dos livros paroquiais comuns é consultada por Pároco e Bispo Diocesano (visita pastoral, Cân. 397); a de `ORDEM` e `RESERVADO`, exclusivamente pelo Bispo Diocesano.

### RN-SAC-09: LGPD e Certidões
- A certidão só é emitida de assento `SEALED`. Em assento marcado como `dadoSensivel` (filiação adotiva) a certidão omite pai, mãe e adotantes; averbações reservadas ou pendentes de homologação também são omitidas.
- **Ressalvas:** o teor selado nunca é sobrescrito, mas a certidão anexa ao texto cada ressalva atestada ("no campo X, onde consta Y, leia-se Z"), para não repetir como certo um dado já retificado. A justificativa da retificação não vai para a certidão. Em assento `dadoSensivel`, a ressalva cujo campo toca a filiação (pai, mãe, adotante, genitor) não é anexada, para não reabrir por retificação o dado que a certidão simples omite.
- O documento de cada participante é cifrado em repouso.
- Visão 360º: `GET /api/v1/sacramentos/vinculados/{pessoaId}` lista os assentos em que o fiel ou clérigo está vinculado, respeitando a visibilidade do ator; cada item informa o participante e o papel que a pessoa ocupa no termo.

### RN-SAC-10: Vida Sacramental nas Fichas e Aprovação de Vínculos
- As fichas de Fiel e de Clérigo exibem a seção "Vida sacramental" **somente para consulta**: assentos do módulo `sacramento` em que a pessoa está vinculada e o tipo de participação que teve. Os cadastros seguem módulos separados e nenhum dado sacramental é copiado para `fiel` ou `clero`. Não há vincular, aprovar nem desvincular a partir da ficha. A seção é visível a Pároco, Secretaria e Bispo Diocesano; demais perfis não a veem.
- **Tela de Aprovações:** a aba "Vínculos Sacramentais" (visível ao Pároco) lista os vínculos propostos pela Secretaria com o sacramento, o termo, o tipo de participação, o nome atestado e o cadastro proposto para conferência. Como nas demais solicitações da tela, a linha tem apenas o menu "Ações" (Visualizar detalhes); a decisão do Pároco (aprovar ou rejeitar) é tomada no painel de detalhes, na seção "Tomada de decisão" (`GET /api/v1/sacramentos/vinculos-pendentes`).
- **Notificação:** quando a Secretaria cria vínculos pendentes (ao vincular, lavrar ou editar rascunho), cada Pároco ativo recebe uma notificação persistente `SACRAMENTO_VINCULO_PENDENTE` com a quantidade e o tipo do sacramento, sem dados pessoais.
- O Pároco é o único que desvincula, a partir do registro do sacramento. Assentos cancelados não aceitam novos vínculos.

---

## 4. Fluxos Operacionais e Casos de Uso
1. **Escrituração:** Secretaria lava o rascunho com os dados em mãos → completa livro/folha/termo → Pároco homologa.
2. **Vínculo tardio:** pessoa cadastrada depois → Secretaria ou Pároco vincula o participante ao `Fiel`/`Clerigo`.
3. **Averbação:** Secretaria digita a nota após documento ou notificação externa → Pároco homologa.
4. **Retificação:** Pároco registra ressalva justificada sobre termo selado.
5. **Certidão:** extração narrativa do assento homologado.

Endpoints em `/api/v1/sacramentos`: `POST` (lavrar), `GET` (listar, `?tipo=`), `GET /{id}`, `PUT /{id}` (rascunho), `POST /{id}/homologacao`, `PATCH /{id}/participantes/{participanteId}/vinculo`, `GET /vinculos-pendentes`, `POST /{id}/participantes/{participanteId}/vinculo/aprovacao`, `POST /{id}/participantes/{participanteId}/vinculo/rejeicao`, `POST /{id}/participantes/{participanteId}/desvinculo`, `POST /{id}/averbacoes`, `POST /{id}/averbacoes/{averbacaoId}/homologacao`, `POST /{id}/retificacoes`, `POST /{id}/cancelamento`, `POST /{id}/notificacoes`, `GET /{id}/certidao`, `GET /{id}/historico`, `GET /vinculados/{pessoaId}`.

---

---

## 5. Integração e Bounded Contexts Relacionados
- **`fiel` / `clero`:** leitura do nome civil por porta (`ConsultaPessoaPort`) apenas para validar o vínculo e preencher o snapshot; o contexto não depende de entidades desses módulos.
- **`aprovacao` / `fiel` (notificações):** a fila de vínculos aparece na tela de Aprovações e a pendência gera notificação persistente aos Párocos.
- **`iam`:** papéis `PAROCO`, `SECRETARIA_PAROQUIAL` e `BISPO_DIOCESANO` definem as alçadas; `ADMIN` é excluído.
- **`observabilidade`:** ações registradas com identificadores opacos.
- **`catequese`:** Consome `CriacaoRascunhoAssentoPort` para gerar rascunhos (`DRAFT`) de Batismo e Confirmação após agendamento/celebração catequética, preservando a homologação exclusiva do Pároco.

---

## 6. Privacidade & Segurança (LGPD e RBAC)
- Todos os endpoints exigem `@PreAuthorize` por papel; as alçadas são reforçadas nos casos de uso pela `AlcadaSacramentalPolicy`.
- Nome e documento de participantes são dados pessoais; ficam restritos às telas e APIs do módulo, acessíveis a Pároco e Secretaria, e jamais em logs.
- Interface: página `/sacramentos` com uma aba por sacramento, visível a Pároco, Secretaria e Bispo Diocesano; ações de fé pública aparecem apenas ao Pároco; a opção de livro reservado aparece apenas a Pároco e Bispo Diocesano.
