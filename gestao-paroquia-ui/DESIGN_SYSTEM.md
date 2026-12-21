# Design System — `gestao-paroquia-ui`

Documento canônico e global do padrão visual do sistema. Referência única — não duplicar estes trechos em outros arquivos, apenas apontar para cá. Leitura e aplicação **obrigatórias** em toda tela, componente, modal ou formulário, novo ou existente, sem exceção de módulo.

Toda mudança que altere um destes componentes ou padrões (`ActionButton`, `IconActionButton`, `SearchField`, `InfoField`, `DIALOG_CONTENT_SCROLL_SX`, estrutura de Dialog, `createAppTheme`/`ThemeModeContext`) **DEVE** atualizar este arquivo na mesma alteração.

---

## 1. Layout de Página

```tsx
<Stack spacing={3}>
  <PageHeader
    icon={<PersonOutlineIcon sx={{ fontSize: 32, color: 'primary.main' }} />}
    title="Título da Página"
    subtitle="Descrição objetiva do módulo"
    actions={<ActionButton title="Novo Registro" icon={<AddIcon />} color="primary" onClick={handleOpenCreate} />}
  />
  {/* busca, tabela, etc. */}
</Stack>
```

- Contêiner raiz de toda rota: `<Stack spacing={3}>`.
- Cabeçalho sempre via `PageHeader` (`src/shared/presentation/components/PageHeader.tsx`), nunca `Typography` solto.

## 2. Busca — `SearchField`

Componente único: `src/shared/presentation/components/SearchField.tsx`. Nunca reimplementar `TextField` + `SearchIcon` à mão.

```tsx
<SearchField value={busca} onChange={setBusca} placeholder="Pesquisar por nome ou CPF..." />
```

- Props: `value`, `onChange(value: string)`, `placeholder?`, `ariaLabel?`, `sx?`, `debounceMs?`.
- Envolto em landmark `role="search"`, usa `type="search"`, nome acessível (`aria-label`) e botão imediato de limpar (`✕`) quando preenchido.
- Internamente já aplica `Box maxWidth:400` + `TextField fullWidth size="small"` + `InputAdornment` com `SearchIcon`.
- Filtros adicionais (`SearchableSelect`, Switch) ficam fora do `SearchField`, lado a lado, em `Stack`/`Paper` bespoke por tela — não existe (nem deve ser criado) um `FilterBar` genérico.

## 2.1. Listas de Valores — Pesquisa Obrigatória

Toda lista de seleção permite digitar para pesquisar, independentemente da quantidade de opções. A regra abrange todas as telas, filtros, formulários, modais, drawers, seleção múltipla e **Linhas por página**. São proibidos `Select`, `TextField select` e `<select>` nativo sem pesquisa. Menus de ações, abas, switches e seletores de data mantêm sua função.

- Base única: `SearchableAutocomplete` em `src/shared/presentation/components/`. Usa MUI Autocomplete com `size="small"`, mensagens em português e `freeSolo={false}`. A pesquisa local ignora maiúsculas e acentos e considera o rótulo visível.
- Aparência integrada ao `TextField outlined small`: altura, padding, tipografia, superfície e borda seguem o tema compartilhado (`MuiAutocomplete` em `createAppTheme`), em ambos os modos. Seta e limpeza são adornos sem borda de botão; preservam foco e acessibilidade. Seleção múltipla cresce para acomodar chips, sem altura fixa nem corte de conteúdo. Não compactar o autocomplete isoladamente nem aplicar estilos por tela.
- Para códigos, enums e IDs: `SearchableSelect`. Recebe `value`, `label`, opções declarativas e `onChange({ target: { value, name } })`; suporta `multiple`, `disabled`, `required`, `error`, `helperText` e referência ao input. Integrar formulários por `Controller` do React Hook Form.
- `MenuItem` dentro de `SearchableSelect` descreve uma opção com valor, rótulo e disponibilidade; não renderiza um Select. `StatusIcon` conserva ícone e texto nas opções e é pesquisado pelo texto.
- Digitar pesquisa nunca altera o código selecionado. Selecionar ou remover uma opção atualiza o valor. Não cadastrar valores livres pelo autocomplete.
- Seleções múltiplas exibem chips removíveis. Limpeza da seleção simples só é habilitada se existir opção de valor vazio e o campo não for obrigatório.
- O contexto fornece opções autorizadas e mantém dependências entre campos, valores de edição e disponibilidade. Não ampliar consultas nem expor novos dados pessoais.
- Para objetos, usar `SearchableAutocomplete` com `getOptionLabel`, igualdade por ID e `renderInput` com `TextField size="small"`. O contexto apresenta carregamento, ausência e falhas das consultas.

```tsx
<Controller name="organizacaoId" control={control} render={({ field }) => (
  <SearchableSelect {...field} label="Organização" required error={Boolean(errors.organizacaoId)}
    helperText={errors.organizacaoId?.message}>
    {organizacoes.map((opcao) => <MenuItem key={opcao.id} value={opcao.id}>{opcao.nome}</MenuItem>)}
  </SearchableSelect>
)} />
```

A suíte `searchableListsArchitecture.test.ts` impede seletores sem pesquisa e uso de componentes MUI não padronizados nas telas, inclusive com aliases de importação.

## 3. Botões — `ActionButton` / `IconActionButton`

**Proibido** `<Button>`/`<IconButton>` cru do MUI em páginas e componentes de feature. Sempre:

- Texto: `ActionButton` (`src/shared/presentation/components/ActionButton.tsx`) — props `title`, `icon`, `color`, `variant`, `type`, `form?`, `disabled`, `fullWidth`, `component`.
- Só ícone: `IconActionButton` (`src/shared/presentation/components/IconActionButton.tsx`) — sempre com `Tooltip` (`title`) e `aria-label`.

### 3.1. Semântica Obrigatória de Cores e Ícones

Todos os botões normais (`ActionButton`), de ícone (`IconActionButton`) e itens de menu de ação (`TableActionMenu`) devem seguir estritamente o catálogo canônico de cores e ícones:

| Ação / Propósito | Cor | Variante Padrão | Ícones Canônicos |
| :--- | :--- | :--- | :--- |
| **Criar / Novo Fiel / Clérigo** | `primary` | `contained` | `PersonAddIcon` |
| **Criar / Nova Pastoral / Movimento** | `primary` | `contained` | `GroupAddIcon` |
| **Criar / Nova Unidade Territorial** | `primary` | `contained` | `AddHomeWorkIcon` |
| **Criar / Novo Local / Espaço** | `primary` | `contained` | `AddLocationAltIcon` |
| **Criar / Novo Evento de Calendário** | `primary` | `contained` | `EventNoteIcon` |
| **Criar / Novo Assento / Ata / Projeto** | `primary` | `contained` | `PostAddIcon` |
| **Criar Genérico / Novo Parâmetro** | `primary` | `contained` | `AddIcon` |
| **Salvar / Gravar Registro** | `primary` | `contained` | `SaveIcon` |
| **Confirmar / Submeter / Entrar** | `primary` | `contained` | `CheckCircleIcon`, `LoginIcon` |
| **Aprovar / Homologar / Concluir** | `success` | `contained` ou item de menu | `CheckCircleIcon`, `VerifiedIcon` |
| **Ativar / Reativar Registro** | `success` | item de menu ou `outlined` | `ToggleOnIcon`, `CheckCircleIcon` |
| **Cancelar / Fechar Diálogo / Voltar** | `secondary` | `outlined` ou `text` | `CloseIcon`, `ArrowBackIcon` |
| **Limpar Filtros / Desmarcar** | `secondary` | `outlined` | `ClearAllIcon`, `FilterAltOffIcon` |
| **Filtrar / Aplicar Busca** | `primary` | `contained` | `FilterListIcon`, `FilterAltIcon` |
| **Visualizar / Detalhes** | `primary` | item de menu ou `text` | `VisibilityIcon` |
| **Editar / Alterar / Ressalva** | `primary` | item de menu ou `outlined` | `EditIcon`, `EditNoteIcon` |
| **Vincular / Relacionar Membro/Organização** | `primary` | `contained` ou `outlined` | `LinkIcon` |
| **Download / Exportar (PDF, CSV, Excel)** | `primary` | `outlined` | `DownloadIcon`, `PictureAsPdfIcon`, `FileDownloadIcon` |
| **Atualizar / Sincronizar** | `primary` | `outlined` ou `IconActionButton` | `RefreshIcon` |
| **Inativar / Desativar** | `error` | item de menu ou `contained` | `ToggleOffIcon`, `BlockIcon`, `PersonOffIcon` |
| **Vetar / Rejeitar Proposta** | `error` | `contained` ou item de menu | `BlockIcon`, `CancelIcon` |
| **Excluir / Deletar / Remover** | `error` | item de menu ou `contained` (diálogo) | `DeleteIcon` |

Submissão a partir de um botão fora do `<form>` (ex.: rodapé de `Drawer`): usar `form="id-do-form"` no `ActionButton`, nunca sair do componente para isso.

**Nunca usar `ActionButton` para um controle só-ícone.** `ActionButton` sempre renderiza texto visível (`label` ou, na ausência dele, o `title` inteiro por extenso) — usá-lo sem `label` para um botão pequeno (ex.: zoom in/out, seta de navegação) produz ícone espremido com o `title` completo ao lado, quebrando o layout. Controle só-ícone é sempre `IconActionButton`.

## 4. Diálogos (Modais)

Estrutura obrigatória:

```tsx
<Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
  <DialogTitle>Título</DialogTitle>
  <form onSubmit={handleSubmit(onSubmit)} noValidate>
    <DialogContent dividers sx={DIALOG_CONTENT_SCROLL_SX}>
      <Stack spacing={2.5}>
        <Card variant="outlined" sx={{ borderRadius: 2 }}>
          <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
            <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 2 }}>
              <Icon color="primary" fontSize="small" />
              <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'primary.main' }}>
                Nome da Seção
              </Typography>
            </Stack>
            <Grid container spacing={2}>
              {/* campos */}
            </Grid>
          </CardContent>
        </Card>
      </Stack>
    </DialogContent>
    <DialogActions>
      <ActionButton title="Cancelar" icon={<CloseIcon />} color="secondary" onClick={onClose} />
      <ActionButton title="Salvar" icon={<SaveIcon />} color="primary" type="submit" />
    </DialogActions>
  </form>
</Dialog>
```

Regras:

- `dividers` **sempre** presente em `DialogContent`.
- `sx={DIALOG_CONTENT_SCROLL_SX}` (import de `@/theme/dialogStyles`) **sempre** presente — limita altura e habilita rolagem em telas baixas. Não reimplementar o objeto `sx` inline.
- Todo grupo de campos vive dentro de `Card variant="outlined" + CardContent`, com cabeçalho `Icon + Typography subtitle2` — mesmo quando o modal tem só uma seção. Proibido campo solto direto no `Stack`/`Box` do `DialogContent` (exceções abaixo).
- `maxWidth`: guiado pelo conteúdo, não fixo. `md` para formulários com várias seções/campos; `sm` para formulários curtos ou confirmações com campo de texto; evitar `xs` sempre que houver `multiline`/`textarea`.
- Exceções documentadas ao padrão de Card (não recriar Card para estes casos):
  - Wizards/Steppers (`ImportModal.tsx`): cada step é `Stack spacing={2.5}` flat, sem Card.
  - Modais de tabela/gestão de lista (`OrganizacaoMembrosModal.tsx`): tabela + toolbar inline, sem Card/Grid.
- **Ordem dos botões em `DialogActions`:** `Cancelar`/`Fechar` (sempre `color="secondary"`) é **sempre o primeiro**; ações intermediárias e a ação principal (`Salvar`, `Editar`, `Confirmar`) vêm depois, com a principal por último — também nos modais de visualização (ex.: `Fechar`, `Editar`). Guardrail: `dialogLayoutArchitecture.test.ts` (ordem, `color="secondary"`, `CardContent` com `sx={{ p: 2, '&:last-child': { pb: 2 } }}` e `Grid container spacing={2}` em arquivos `*Modal.tsx`/`*Dialog.tsx`).
- **Um único controle de fechar por Dialog/Drawer.** O botão canônico é o `ActionButton` "Cancelar"/"Fechar" no `DialogActions`/rodapé. Proibido adicionar também um "X" no cabeçalho/título chamando o mesmo `onClose` — isso duplica a mesma ação. Se o cabeçalho precisar de um controle de fechar (ex.: `Drawer` sem `DialogActions`), esse É o único controle: não replicar embaixo.
- **`<DialogTitle>` simples:** Sempre string pura diretamente no nó (`<DialogTitle>Título do Modal</DialogTitle>`). É **expressamente proibido** aninhar `<Typography>` dentro de `<DialogTitle>`.
- **`size="small"` mandatório em todos os inputs:** Todo `<TextField>`, autocomplete e `<FormControl>` dentro de diálogos DEVE usar `size="small"` (40px). Proibido input medium (56px).
- **`noValidate` na tag `<form>`:** Obrigatório para desabilitar balões nativos do browser e delegar erros ao Zod + React Hook Form.
- **Confirmações acessíveis (`ConfirmDialog`):** Proibido `window.confirm`/`window.alert` em telas. Use `src/shared/presentation/components/ConfirmDialog.tsx` (`title`, `description`, `confirmLabel`, `confirmColor`, `isPending`, `onConfirm`, `onClose`).
- **Guardrail automatizado:** `src/shared/presentation/components/dialogArchitecture.test.ts` valida via AST `<DialogTitle>` sem `<Typography>`, `<DialogContent dividers sx={DIALOG_CONTENT_SCROLL_SX}>`, `<form noValidate>`, `<TextField size="small">`, ausência de `<Button>`/`<IconButton>` crus e ausência de `window.confirm`/`window.alert`.

## 4.1. Espaçamento de Campos

Mecanismo e valor são fixos, não "ao gosto da tela":

- Agrupamento de seções dentro de `DialogContent` (o wrapper que envolve os `Card`s, ou os campos quando não há Card — wizards/telas de confirmação): sempre `<Stack spacing={2.5}>`.
- Campos dentro de um `Card`/seção: sempre `<Grid container spacing={2}>` (MUI 9; `Grid2` foi removido).
- **Proibido** `<Box sx={{ display: 'flex', flexDirection: 'column', gap: N }}>` como substituto do `Stack` acima — é o mesmo papel, mas com valor de espaçamento à mercê de quem escreveu a tela. Se já existe um `Box`+`gap` assim em código legado, ao tocar o arquivo migre para `Stack spacing={2.5}`.
- Exceção: containers de resumo/dashboard (cards de métricas, listas de widgets fora de Dialog) não seguem esta regra — ela vale para telas com campos de formulário/detalhe.

## 5. Tríade de Estados Assíncronos

- **Loading:** `<Skeleton>` com dimensões próximas ao conteúdo real. Nunca tela em branco.
- **Empty:** `<EmptyState icon={...} title="..." description="..." action={<ActionButton .../>} />` (`src/shared/presentation/components/EmptyState.tsx`).
- **Error:** alerta contextual com ação de `refetch()`.

## 6. Indicadores Categóricos — `StatusIcon`

- Categorias, tipos, sacramentos e status de ciclo de vida **sempre** via `<StatusIcon {...get<Propriedade>Meta(valor)} />` (`src/shared/presentation/components/StatusIcon.tsx`).
- Nunca exibir enum cru (`EM_MANUTENCAO`) — sempre mapeador de rótulo amigável.

## 6.1. Telas de Visualização/Detalhe — `InfoField`

Toda tela somente-leitura que mostra a ficha completa de uma entidade (`*ViewModal.tsx`, `*DetalhesDrawer.tsx`) usa o componente compartilhado `InfoField` (`src/shared/presentation/components/InfoField.tsx`) — nunca uma reimplementação local nem pares soltos de `Typography` caption+valor.

```tsx
<InfoField label="E-mail" icon={<EmailIcon fontSize="inherit" />} value={dados.email} />
```

- **Todo campo tem `icon`**, semanticamente condizente com o dado (e-mail → `EmailIcon`, telefone → `PhoneIcon`/`WhatsAppIcon`, data → `EventIcon`/`CakeIcon`/`ScheduleIcon`, endereço → `LocationOnIcon`, documento/identificação → `BadgeIcon`, categoria/tipo → `CategoryIcon`, descrição → `DescriptionIcon`). Nenhum `InfoField` sem `icon`.
- Importar sempre de `@/shared/presentation/components/InfoField` — não duplicar localmente.
- Não é uma regra "por módulo de negócio": aplica-se a qualquer tela nova de detalhe, independente da entidade.

## 6.2. Iconografia Canônica para Tipo, Encargo e Grau

A representação de atributos estruturais e eclesiásticos deve respeitar estritamente a dignidade canônica e a semântica do domínio, usando **exclusivamente a família MUI Filled** (proibidos `Outlined`, `Rounded`, `Sharp` e `TwoTone` — validado por `dialogArchitecture.test.ts`), **paridade obrigatória Sidebar × `PageHeader`**, e o mini-set eclesial customizado em `src/shared/presentation/components/icons/` (`HostiaIcon`, `AliancasIcon`, `CruzPastoralIcon`, `EstolaDiaconalIcon`):

| Conceito / Informação | Campo / Contexto | Ícone Canônico | Diretriz Específica |
| :--- | :--- | :--- | :--- |
| **Tipo (Genérico / Categoria)** | Rótulo geral ou `OUTRO` | `CategoryIcon` / `HelpIcon` | Padrão geométrico; `HelpIcon` Filled apenas para status desconhecido. |
| **Tipo de Sacramento** | Assentos e Vínculos | `MenuBookIcon` | Representa os Sagrados Livros Paroquiais e o sacramento registrado. |
| **Sacramentos (Individuais)** | Fichas e Assentos | `WaterDropIcon` / `HostiaIcon` / `LocalFireDepartmentIcon` / `AliancasIcon` / `CruzPastoralIcon` | Batismo, Eucaristia (e Sacrário), Crisma, Matrimônio e Ordem. |
| **Tipo de Unidade Territorial** | Matriz / Comunidade | `ChurchIcon` / `PlaceIcon` | `ChurchIcon` exclusivo da Matriz; `PlaceIcon` para comunidades/capelas. |
| **Tipo de Local Físico** | Igreja / Salão / Sala | `ChurchIcon` / `MeetingRoomIcon` / `DoorFrontIcon` | Representação arquitetônica do espaço. |
| **Tipo de Aquisição do Solo** | Unidades Territoriais | `ReceiptLongIcon` | Título imobiliário ou escritura de aquisição. |
| **Patrimônio / Ativos** | Sidebar e `PageHeader` | `Inventory2Icon` | Representa inventário e bens móveis/patrimoniais (evita confusão bancária de `AccountBalanceIcon`). |
| **Serviço Paroquial / Assistencial** | Organismos e Eventos | `HandshakeIcon` | Distingue serviço operacional/caritativo de `VolunteerActivismIcon` (Pastorais). |
| **Encargo (Campo Geral)** | Ficha / Provisão | `AssignmentIndIcon` | Atribuição canônica/designação individual formal de ofício pastoral. |
| **Encargo: Pároco** | Função Eclesiástica | `ChurchIcon` | Pastor próprio e autoridade titular da Paróquia. Proibido ícones de TI (`AdminPanelSettingsIcon`). |
| **Encargo: Adm. Paroquial** | Função Eclesiástica | `AssignmentIndIcon` | Provisão administrativa temporária da paróquia. Proibido ícones de TI (`ManageAccountsIcon`). |
| **Encargo: Vigário Paroquial** | Função Eclesiástica | `SupervisorAccountIcon` | Cooperador pastoral do pároco no atendimento paroquial. |
| **Encargo: Diácono Auxiliar** | Função Eclesiástica | `EstolaDiaconalIcon` | Assistência litúrgica no Altar e ministério da Palavra (proibido `CoPresentIcon`). |
| **Encargo: Bispo / Emérito** | Função Eclesiástica | `WorkspacePremiumIcon` | Dignidade episcopal e mérito canônico alcançado. |
| **Grau da Ordem (Campo)** | Ficha do Clérigo | `WorkspacePremiumIcon` | Grau sacramental ministerial da Ordem sacerdotal. |
| **Grau: Diaconato** | Diácono Transitório/Permanente | `EstolaDiaconalIcon` | Ministro ordenado assistente (1º grau). Proibido `VolunteerActivismIcon` / `CoPresentIcon`. |
| **Grau: Presbiterado Diocesano** | Padre Diocesano / Clero | `CruzPastoralIcon` | Ministro sagrado incardinado na diocese (2º grau da Ordem; proibido `BadgeIcon`). |
| **Grau: Presbiterado Religioso** | Padre Religioso / Religioso(a) | `AutoStoriesIcon` | Ministro sagrado/consagrado sob regra de vida (`ShieldIcon` reservado a AVCB). |
| **Grau: Episcopado** | Bispo | `WorkspacePremiumIcon` | Plenitude e coroamento do Sacramento da Ordem (3º grau). |

### 6.3. Logos, Favicon e Imagens Institucionais
- Usar sempre `resolveParishLogo` e `applyLogoFallback` (`src/shared/presentation/utils/parishLogo.ts`) com `width`/`height` intrínsecos e `decoding="async"`.
- Proibido manter resíduos de template (`logo192.png`/`logo512.png`/`favicon.ico` genéricos) ou duplicatas desnecessárias em `public/` e `resources/`.
- Em `LogoUploadCard`, atualizar o timestamp de cache apenas após upload e revogar `ObjectURL` no cleanup de `useEffect`.

## 7. Tabelas

- Cabeçalho: `TableHead` com `backgroundColor: 'action.hover'` e células `fontWeight: 600/700`.
- **Clique na Linha para Visualização de Detalhes:** Toda tabela do sistema deve permitir abrir o modal ou drawer de detalhes ao clicar na linha (`TableRow`), em paridade com o botão de "Visualizar" do menu de ações. A linha deve possuir `role="button"`, `tabIndex={0}`, `sx={{ cursor: 'pointer' }}`, `onClick={() => onVisualizar(item)}` e `onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onVisualizar(item); } }}`. A célula final contendo o menu de ações (`TableActionMenu`) deve conter **obrigatoriamente** `onClick={(e) => e.stopPropagation()}` para evitar que a abertura do menu dispare a navegação ou abertura do modal da linha.
- Ações de linha: usar exclusivamente `TableActionMenu`, inclusive para uma única ação. Gatilho `IconActionButton` pequeno, delineado, com `MoreVert` (`⋮`), sem texto visível ou preenchimento; proibido o botão `… Ações` e ações textuais diretamente na célula. Tooltip e nome acessível “Ações”, `aria-haspopup`, `aria-expanded` e vínculo ao menu são obrigatórios. Preservar permissões, estados desabilitados e callbacks.
- **Cores semânticas obrigatórias nos itens do menu de ação (`TableActionMenu`):**
  - **Ações primárias e de visualização/edição:** Visualizar ficha/detalhes, Editar, Membros utilizam `color="primary"` no ícone (ex.: `<VisibilityIcon fontSize="small" color="primary" />`, `<EditIcon fontSize="small" color="primary" />`, `<GroupsIcon fontSize="small" color="primary" />`).
  - **Ações destrutivas / restritivas:** Excluir, Inativar, Desativar, Vetar, Rejeitar, Cancelar utilizam `color="error"` no ícone (ex.: `DeleteIcon color="error"`, `ToggleOffIcon color="error"`, `BlockIcon color="error"`, `HighlightOffIcon color="error"`).
  - **Ações de sucesso / homologação / ativação:** Aprovar, Homologar, Ativar, Reativar, Concluir utilizam `color="success"` no ícone (ex.: `CheckCircleIcon color="success"`, `VerifiedIcon color="success"`, `ToggleOnIcon color="success"`).
  - **Ações de processo / saída:** Registro de saída/retirada, emissão documental utilizam `color="info"`.
  - **Ações de alerta / atenção:** Envio para manutenção utilizam `color="warning"`.
- O menu compartilhado impede propagação de clique e teclado para a linha, permite navegação por teclado e restaura foco ao fechar. Validar `TableActionMenu.test.tsx` e `tableActionsArchitecture.test.ts` nos novos componentes.
- Paginação obrigatória: `SearchableTablePagination` com `[5, 10, 25]`. A quantidade é pesquisável e sua alteração retorna à primeira página. `onRowsPerPageChange` recebe `{ target: { value: string } }`; `onPageChange` mantém o contrato MUI. O seletor simples interno do MUI fica desabilitado. Proibido TablePagination direto em telas.
- `SearchableTablePagination` é o rodapé semântico (`TableFooter`/`TableRow`/`TableCell`): montar **dentro do `Table`, após o `TableBody`**, nunca após `TableContainer`, Card ou Paper. Informar `colSpan` com o número de colunas visíveis, respeitando colunas condicionais por permissão.
- No rodapé, “Linhas por página” usa rótulo externo acessível e autocomplete compacto: seletor, anterior e próximo têm **38 px de altura** no zoom 100%. Estilo local ao componente de paginação; proibido reduzir inputs de formulários, filtros ou modais para esse tamanho. Em viewport estreito, os grupos podem quebrar linha dentro do rodapé, sem sair da tabela.
- A suíte `tablePaginationArchitecture.test.ts` verifica posição e `colSpan`; testes e QA no navegador verificam pesquisa, navegação e igualdade de altura.

```tsx
<Table>
  <TableHead>{/* cabeçalho */}</TableHead>
  <TableBody>{/* linhas */}</TableBody>
  <SearchableTablePagination colSpan={4} count={total} page={pagina} rowsPerPage={linhas}
    onPageChange={(_, proxima) => setPagina(proxima)}
    onRowsPerPageChange={({ target }) => setLinhas(Number(target.value))} />
</Table>
```

### 7.1. Seção de Pesquisa e Filtros (Externa à Tabela)

- **Regra Mandatória:** A seção de pesquisa e filtros deve ficar **sempre por fora** do quadro da tabela (nunca dentro do mesmo `Card` ou `TableContainer`).
- **Padrão Canônico:** Um componente `<Paper sx={{ p: 2, mb: 3 }}>` (ou componente `FilterBar` dedicado) contendo o campo canônico `SearchField` (com ícone de lupa, `size="small"` e busca textual) acompanhado dos seletores de filtragem (`SearchableSelect`).
- **Tabela Isolada:** A tabela deve residir em seu próprio `<TableContainer component={Paper}>` (ou container isolado exclusivo para a tabela, sem misturar campos de busca dentro do quadro).
- **Proibição Expressa:** É estritamente proibido colocar `<TextField>` ou `<SearchField>` dentro do cabeçalho ou corpo do mesmo `Card` que engloba o `TableContainer`.

## 8. Tokens e Estilo

- Só tokens semânticos do tema (`primary.main`, `error.main`, `divider`, `theme.custom.*`). Proibido hex cru no JSX.
- `shape.borderRadius: 12` do tema nunca sobrescrito para 0.
- **Contraste WCAG 2.2 AA:** Botões `contained` sobre `secondary` (`#C59B27`) usam texto escuro (`#172033`, contraste > 7.5:1); `outlined` em `secondary` no modo claro usa `#8A6A10` (≥ 4.8:1).

## 9. Modo Escuro, Sem FOUC e Preferências do SO

O sistema suporta preferência `light | dark | system` (`createAppTheme(mode)` em `src/shared/presentation/theme/theme.ts`, gerenciado por `ThemeModeProvider`/`useThemeMode()` em `src/shared/presentation/context/ThemeModeContext.tsx`), com `<meta name="color-scheme" content="light dark">` em `index.html`, variáveis CSS em `index.css` para prevenir FOUC, `scrollbar-color` com fallback WebKit, `@media (prefers-reduced-motion: reduce)` e `@media (forced-colors: active)`. Regra única e não-negociável:

- **Dentro de um componente, cor de tema sempre via `useTheme()` do MUI** (`const theme = useTheme()`), nunca `import theme from '.../theme'` (essa é a instância clara estática, fixa, que não reage ao modo ativo). O import estático só é aceitável em código que não é componente React (ex.: uma constante de módulo calculada uma vez fora de qualquer render) — e mesmo assim, prefira passar a cor como parâmetro vindo de quem chama (que tem o hook).
- Ao ler `theme.custom.*` num componente, use encadeamento opcional com fallback (`theme.custom?.subtlePanelBg ?? '#F8F9FA'`) — o `useTheme()` de um componente renderizado fora do `ThemeModeProvider` (comum em teste unitário isolado) devolve o tema default do MUI, que não tem `custom`.
- Nunca hardcode um hex ou `theme.palette.grey[N]` assumindo fundo claro — ambos os modos precisam ficar legíveis; se a cor depende do modo, calcule a partir de `theme.palette.mode === 'dark'` ou de um token em `customTokensByMode` (`src/shared/presentation/theme/theme.ts`).

---

## 10. Navegação Lateral

A configuração única reside em `src/shared/presentation/components/navigation/navigation.ts`. Ordem por finalidade, não alfabética:

| Seção | Ordem dos itens |
| --- | --- |
| Visão geral | Painel, Notificações, Relatórios |
| Pessoas e comunidades | Fiéis, Clero, Pastorais e Movimentos |
| Vida pastoral | Calendário, Projetos, Sacramentos |
| Governo paroquial | Governo & Território, Organograma, Conselhos & Atas |
| Espaços e recursos | Locais, Patrimônio, Reservas |
| Administração | Aprovações, Ajustes cadastrais, Configurações |

- Preservar os predicados existentes de permissão e as rotas. Omitir seções vazias após filtragem.
- Cabeçalhos em caixa normal, legíveis, com fundo sutil do tema e controle de expandir/recolher. Itens recuados com linha divisória discreta; destaque da rota ativa distinto do cabeçalho.
- Cabeçalhos operáveis por teclado com `aria-expanded` e `aria-controls`; links reais com `aria-current="page"` na rota ativa.
- Ao mudar de rota, abrir o grupo correspondente; respeitar recolhimento manual enquanto a rota não mudar. Outros grupos conservam seu estado.
- Modo compacto mantém agrupamento por separadores, ícones, nomes acessíveis e tooltips. Mobile usa a mesma configuração e fecha a gaveta após navegação. Rolagem ocorre apenas na área de links, sem cortar o cabeçalho da aplicação.
- Validar agrupamento, paridade dos 14 papéis, teclado, foco, links e responsividade nos temas claro/escuro. Não criar menus independentes por módulo.

## Componentes-fonte desta doc

| Componente/constante | Arquivo |
| --- | --- |
| `PageHeader` | `src/shared/presentation/components/PageHeader.tsx` |
| `ActionButton` | `src/shared/presentation/components/ActionButton.tsx` |
| `IconActionButton` | `src/shared/presentation/components/IconActionButton.tsx` |
| `SearchField` | `src/shared/presentation/components/SearchField.tsx` |
| `SearchableAutocomplete`, `SearchableSelect`, `SearchableTablePagination` | `src/shared/presentation/components/` |
| `EmptyState`, `ConfirmDialog`, `InfoField` | `src/shared/presentation/components/` |
| `dialogArchitecture.test.ts` | `src/shared/presentation/components/dialogArchitecture.test.ts` |
| `DIALOG_CONTENT_SCROLL_SX` | `src/shared/presentation/theme/dialogStyles.ts` |
| `StatusIcon` | `src/shared/presentation/components/StatusIcon.tsx` |
| `createAppTheme`, `customTokensByMode` | `src/shared/presentation/theme/theme.ts` |
| `ThemeModeProvider`, `useThemeMode` | `src/shared/presentation/context/ThemeModeContext.tsx` |

## Casos não cobertos

Se um caso não estiver descrito aqui, resolva por analogia às regras das seções acima (semântica de cor, estrutura de Card, tríade de estados) e, se necessário, atualize este documento — não crie um padrão paralelo em uma tela específica.
