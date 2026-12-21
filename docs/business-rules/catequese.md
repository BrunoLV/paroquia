# Regras de Negócio: Catequese

## 1. Visão Geral e Propósito
O módulo **Catequese** (`br.com.nsfatima.gestao.catequese` / `/catequese`) gerencia a Iniciação à Vida Cristã e a educação permanente da fé nas modalidades **Infantil / 1ª Eucaristia**, **Perseverança**, **Crisma de Jovens** e **Adultos / IVC**, em conformidade com:
- **Código de Direito Canônico (CIC 1983):** Cânn. 206, 230 §1, 535, 773–780, 842–845, 848, 851–852, 865–868, 882–891, 913–914 e 983.
- **Motu Proprio *Antiquum Ministerium* (2021):** reconhecimento e registro canônico dos Ministros Catequistas instituídos.
- **Diretório para a Catequese — Vaticano (2020)** e **DNC / CNBB Doc. 107 (IVC)**.
- **LGPD (Lei nº 13.709/2018):** Arts. 6º III, 11 I, 14 § 1º, 16, 18 V e 46.

---

## 2. Agregados, Entidades e Value Objects
- **`PlanoCatequese`** (`calendario.planos_catequese`): planejamento paroquial ou comunitário anual (Cân. 776), diretrizes diocesanas, formação de catequistas (Cân. 780), integração com famílias (Cân. 774) e idades referenciais orientativas. Ciclo: `RASCUNHO` → `VIGENTE` (homologação do Pároco/Bispo) → `ENCERRADO` / `ARQUIVADO`.
- **`ItinerarioCatequetico`** (`itinerarios_catequeticos`, `etapas_itinerario`, `encontros_conteudo`, `itinerario_materiais_didaticos`): catálogo flexível de conteúdos com modelo explícito (`IVC_RICA` ou `PLANEJAMENTO_PROPRIO`) e materiais impressos/subsídios (ex.: *"Confirmados na Fé"* — *"Editora Paulus"*).
- **`MinistroCatequista`** (`ministros_catequistas`): registro canônico do fiel instituído como Ministro Catequista, decreto/provisão diocesana e validade do Termo de Proteção de Menores.
- **`TurmaCatequese`** (`turmas_catequese`, `turma_catequistas`): turma vinculada a um plano, com escolha explícita do modelo pedagógico (`IVC_RICA` ou `PLANEJAMENTO_PROPRIO`) e vínculo opcional de itinerário.
- **`EncontroTurma`** (`encontros_turma`): agenda vinculada da turma (encontro regular, encontro de famílias, retiro, evento extra), sincronizada ao módulo `calendario` (`evento_calendario_id`) com suporte a locais e ativos patrimoniais.
- **`DiarioBordoCatequese`** (`diario_bordo_catequese`, `presencas_encontro`): registro pedagógico-pastoral das atividades realizadas, cobertura flexível do itinerário (`TRABALHADO`, `ADAPTADO`, `DISPENSADO` ou atividade extra) e chamada de presença não punitiva.
- **`InscricaoCatequese`** (`inscricoes_catequese`): inscrição sempre vinculada a um `Fiel` existente, situação sacramental prévia, condição catecumenal (`CATECUMENO` / `BATIZADO_EM_INICIACAO`), salvaguarda de menor de 18 anos (Art. 14), adaptação pedagógica sem diagnóstico médico (Cân. 777, 4º) e registro de admissão tardia.
- **`AgendamentoCelebracaoCatequese`** (`agendamentos_celebracao_catequese`, `participantes_celebracao_catequese`): agendamento de sacramentos e ritos catecumenais sincronizados com o calendário oficial.

---

## 3. Regras de Negócio Invariantes
1. **Modelo pedagógico e itinerário opcional (`TurmaCatequese`):**
   - Na abertura da turma, o modelo pedagógico (`IVC_RICA` ou `PLANEJAMENTO_PROPRIO`) é declarado explicitamente.
   - O vínculo de um itinerário é opcional no momento da criação; enquanto `itinerario_id` for nulo, a turma exibe obrigatoriamente o marcador **`Sem itinerário vinculado`** (badge, KPI e filtro).
   - O itinerário funciona como **guia flexível**, nunca como trava rígida: o diário de bordo permite adaptar, dispensar ou registrar encontros fora do roteiro planejado.
2. **Materiais impressos e gratuidade (Cân. 848):**
   - Itinerários permitem listar livros e subsídios adotados (título, editora, autor, ISBN, tipo e observação).
   - Não existe taxa ou cobrança obrigatória de inscrição catequética.
3. **Qualificação e segurança de catequistas (`QualificacaoCatequistaPolicy`):**
   - Apenas membros ativos da **Pastoral da Catequese** (`MEMBRO_PASTORAL_CATEQUESE`) ou **Ministros Catequistas instituídos** (`MINISTRO_CATEQUISTA`) podem ser alocados em turmas.
   - Em turmas infantojuvenis (`INFANTIL_EUCARISTIA`, `PERSEVERANCA`, `CRISMA_JOVENS`), a ausência de **Termo de Proteção de Menores vigente** bloqueia a alocação; em `ADULTOS_IVC`, gera apenas alerta orientativo.
4. **Admissão tardia por discernimento colegiado (`InscricaoCatequese`):**
   - Inscrições em turmas com status `EM_ANDAMENTO` nunca são bloqueadas: ingressam como `EM_DISCERNIMENTO_ADMISSAO_TARDIA` para conversa entre catequistas, coordenador, Pároco e família.
   - A decisão (`acolher` → `EM_CAMINHADA` ou `FILA_ESPERA`) exige parecer pastoral, cifrado em repouso (AES-256-GCM).
5. **Proibição de foro interno (Cân. 983):**
   - Nenhum registro de catequese possui campo de confissão individual ou segredo de consciência.
6. **Acompanhamento de frequência não punitivo (`AcompanhamentoFrequenciaPolicy`):**
   - Faltas justificadas não prejudicam o percentual de participação.
   - Três ou mais ausências consecutivas ou frequência inferior a 75% (a partir de 4 encontros) ativam apenas indicador de **atenção pastoral** para diálogo acolhedor com a família.
7. **Sacramentos e fé pública (`ElegibilidadeCelebracaoCatequesePolicy`):**
   - Impede repetição de Batismo e Confirmação (Cân. 845) e exige Batismo prévio para 1ª Eucaristia (Cân. 842 §1).
   - `PRIMEIRA_EUCARISTIA` e ritos catecumenais permanecem no âmbito pastoral de `catequese` (emissão de lembrança pastoral imprimível).
   - `BATISMO` e `CONFIRMACAO` oferecem ação explícita **"Gerar rascunhos em Sacramentos"**, criando assentos em status `DRAFT` via `CriacaoRascunhoAssentoPort` (sem homologação automática — Cân. 535).

---

## 4. Fluxos Operacionais e Casos de Uso
1. **Planos e Ministros:** criação e edição do plano (`RASCUNHO`), homologação/encerramento pelo Pároco ou Bispo, e cadastro dos Ministros Catequistas instituídos.
2. **Itinerários e Materiais:** cadastro de etapas, conteúdos planejados e materiais impressos (`LIVRO_CATEQUIZANDO`, `MANUAL_CATEQUISTA`, `BIBLIA_CATECISMO`, `SUBSIDIO_FAMILIA`, `APOSTILA_PAROQUIAL`).
3. **Turmas, Agenda e Diário de Bordo:** abertura da turma, alocação qualificada de catequistas, agendamento individual ou em série semanal de encontros (sincronizado ao `/calendario` com reserva automática de sala/ativos) e registro no diário de bordo com cobertura flexível, chamada e exportação CSV.
4. **Inscrições e Discernimento:** vínculo obrigatório a `Fiel`, validação Art. 14 para menores (< 18 anos), encaminhamento de admissão tardia para discernimento e área pessoal `MinhaCatequeseView`. Para evitar troca de telas quando o catequizando não possui cadastro civil (ou precisa de correção nele), perfis autorizados (`PAROCO`, `BISPO_DIOCESANO`, `SECRETARIA_PAROQUIAL`) abrem, a partir do modal de inscrição, o diálogo de cadastro do módulo `fiel` (`FielCadastroDialog`, que reutiliza o `FielFormModal` canônico para criar ou editar). Toda a persistência e validação civil ocorre no módulo `fiel`; a catequese só recebe o `fielId` salvo e o seleciona. O cadastro do fiel é a fonte primária: ao selecionar um fiel, responsável legal, situação sacramental prévia e comunidade são pré-preenchidos a partir dele para confirmação na inscrição, e são atualizados se o cadastro for corrigido; divergências civis devem ser corrigidas no módulo `fiel` (ação "Editar cadastro do fiel"), enquanto dados exclusivamente catequéticos são mantidos em `catequese`. Demais perfis (ex.: `COORDENADOR`) visualizam orientação LGPD para solicitar o cadastro à Secretaria ou ao Pároco. **Elegibilidade sacramental (`ElegibilidadeInscricaoCatequesePolicy`):** a inscrição é recusada quando o fiel já recebeu os sacramentos a que a catequese se destina, considerando o declarado na inscrição (pré-preenchido do cadastro do fiel) somado ao histórico da própria catequese (inscrições anteriores e catequese de Primeira Eucaristia/Crisma `CONCLUIDA`): `INFANTIL_EUCARISTIA` não admite quem já fez a Primeira Eucaristia ou é crismado; `CRISMA_JOVENS` e `PERSEVERANCA` não admitem crismado; `ADULTOS_IVC` só não admite quem já tem Batismo, Eucaristia e Crisma. A tela exibe o motivo e bloqueia o botão; o backend reforça. Além do declarado e do histórico, o vínculo sacramental do módulo `sacramento` é considerado somente-leitura: assento de Batismo ou Confirmação **selado**, com o fiel como recebedor (`BATIZANDO`/`CRISMANDO`) e vínculo aprovado, conta como sacramento recebido (rascunho, cancelado, vínculo pendente e padrinho/madrinha não contam). **Pendência de informação sacramental:** quando a inscrição declara um sacramento que o cadastro não comprova, é criada uma marca de pendência no fiel (`/fieis`) e exibida na inscrição. Batismo e Confirmação deixam de constar como pendentes quando o assento selado existe; a Primeira Eucaristia é comprovada pelo assento selado do livro **facultativo** de Primeira Eucaristia do módulo `sacramento` (Cân. 535 §1 admite outros livros; a paróquia pode não mantê-lo) ou, na sua ausência, resolvida por confirmação manual da Secretaria, do Pároco ou do Bispo (`POST /api/v1/fieis/{id}/pendencias-sacramentais/primeira-eucaristia/confirmacao`). Dado sacramental incorreto deve ser corrigido no cadastro do fiel.
5. **Celebrações e Ritos:** agendamento sincronizado com `/calendario`, certificado pastoral de 1ª Eucaristia e geração assistida de rascunhos em `/sacramentos`.
6. **Consulta somente-leitura:** cada entidade (Planos, Ministros Catequistas, Itinerários, Turmas, Inscrições e Celebrações) dispõe de ficha dedicada de visualização somente-leitura (clique na linha ou ação `Visualizar` do menu), sem exigir abertura de formulário de edição.
7. **Relatórios Pastorais e Gerenciais (`/api/v1/catequese/relatorios/*`):**
   - **Sintético Pastoral:** indicadores agregados e anônimos por ano e comunidade (turmas, turmas em andamento, turmas sem itinerário, inscritos ativos, catequistas alocados, celebrações, distribuição por modalidade e modelo), sem exposição de PII (LGPD / CNBB Doc. 107).
   - **Gerencial & Acompanhamento:** cobertura de itinerário/agenda/diário por turma, catequizandos em atenção pastoral, discernimentos de admissão tardia pendentes e situação dos rascunhos sacramentais de Batismo/Confirmação. Restrito a `PAROCO`, `BISPO_DIOCESANO`, `COORDENACAO_CATEQUESE` e `SECRETARIA`.
   - Exportação nos formatos **CSV**, **PDF** e **DOCX**.

---

## 5. Integração e Bounded Contexts Relacionados
- **`membro`:** `ConsultaIdoneidadeCatequistaPort` valida vínculo ativo na Pastoral da Catequese e vigência do Termo de Proteção de Menores.
- **`calendario` / `reserva`:** `AgendamentoEventoPastoralPort` cria e cancela eventos oficiais (e reservas em cascata) para encontros, retiros e celebrações.
- **`sacramento`:** `CriacaoRascunhoAssentoPort` cria rascunhos `DRAFT` de Batismo e Confirmação sem selar fé pública.
- **`fiel` / `governanca`:** `ConsultaFielResumoPort`, `RegistroConsentimentoPort`, `PortabilidadeCatequeseAdapter` (chave `"catequese"`) e `AnonimizarCatequeseAoAnonimizarFielListener` (`FielAnonimizadoEvent`).
- **`observabilidade`:** leituras em `/api/v1/catequese` auditadas por `AuditoriaLeituraPiiInterceptor` (zero PII em log).

---

## 6. Privacidade & Segurança (LGPD e RBAC)
- **`ADMIN` técnico:** bloqueado (`403 Forbidden`) em todo o módulo Catequese.
- **`PAROCO` / `BISPO_DIOCESANO`:** alçada plena (inclui homologação de planos, discernimento tardio e geração de rascunhos sacramentais).
- **`SECRETARIA_PAROQUIAL`:** gerencia ministros, turmas, inscrições, celebrações, consulta dados de responsável (CPF mascarado em listagens) e gera rascunhos em Sacramentos.
- **`COORDENADOR` da Pastoral da Catequese:** gerencia planos, itinerários, turmas, inscrições, discernimento tardio e celebrações.
- **Catequistas (`CATEQUISTA_TURMA`):** acessam exclusivamente as turmas em que estão alocados, com DTO minimizado (sem nome/CPF do responsável legal).
- **`VIGARIO` / `DIACONO_PAROQUIAL`:** consulta pastoral.
- **`FIEL`:** acessa exclusivamente `MinhaCatequeseView`.
- **Cifragem AES-256-GCM em repouso:** `responsavel_nome`, `responsavel_cpf`, `necessidade_adaptacao_pedagogica`, `observacao_acompanhamento`, `motivo_admissao_tardia`, `parecer_discernimento`, `observacoes_pastorais` e `padrinho_nome`.
