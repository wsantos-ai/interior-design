# Tasks: Stylish Interior — Redesenho de Interiores com IA

**Input**: Design documents from `/specs/001-ai-interior-redesign/`

**Prerequisites**: [plan.md](./plan.md), [spec.md](./spec.md), [research.md](./research.md), [data-model.md](./data-model.md), [contracts/generate-api.md](./contracts/generate-api.md), [quickstart.md](./quickstart.md)

**Tests**: O plano define estratégia de testes unitários (Vitest + React Testing Library) para a lógica determinística; as tarefas de teste abaixo refletem isso. Validação end-to-end é manual via quickstart.md.

**Organization**: Tarefas agrupadas por user story para permitir implementação e teste independentes.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Pode rodar em paralelo (arquivos diferentes, sem dependência de tarefa incompleta)
- **[Story]**: User story a que a tarefa pertence (US1, US2, US3)

## Path Conventions

Projeto único Next.js App Router com `src/` na raiz do repositório, conforme [plan.md](./plan.md).

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Inicialização do projeto Next.js e ferramentas

- [X] T001 Scaffold do projeto Next.js 15 na raiz do repositório via `create-next-app` (TypeScript, Tailwind CSS 4, App Router, diretório `src/`, sem ESLint custom — aceitar defaults), preservando `CLAUDE.md`, `.specify/` e `specs/`; verificar `npm run dev` sobe em http://localhost:3000
- [X] T002 Configurar Vitest + React Testing Library: instalar devDependencies (`vitest`, `@testing-library/react`, `@vitejs/plugin-react`, `jsdom`), criar `vitest.config.ts` (environment jsdom, alias `@/` → `src/`) e script `"test": "vitest run"` em `package.json`
- [X] T003 [P] Criar `.env.example` com `OPENROUTER_API_KEY=` documentada, criar `.env` local (placeholder) e garantir que `.env` está no `.gitignore`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Módulos de domínio compartilhados por todas as user stories (catálogo, validação, prompt, cliente OpenRouter, layout base)

**⚠️ CRITICAL**: Nenhuma user story pode começar antes desta fase

- [X] T004 [P] Implementar catálogo de estilos em `src/lib/styles.ts`: tipo `Style { id, name, description, promptFragment }` e os 8 estilos do data-model (`modern`, `minimalist`, `scandinavian`, `industrial`, `boho`, `classic`, `rustic`, `luxury-contemporary`) com `name`/`description` em pt-BR e `promptFragment` rico em inglês; expor `getStyleById(id)`
- [X] T005 [P] Implementar validação em `src/lib/validation.ts` (usável no cliente e no servidor): MIME permitido (`image/jpeg`, `image/png`, `image/webp`), tamanho decodificado ≤ 10 MB, data URL bem-formada, `styleId` existente no catálogo, `additionalRequirements` ≤ 1000 caracteres; retornar códigos de erro do contrato (`INVALID_IMAGE`, `INVALID_STYLE`, `REQUIREMENTS_TOO_LONG`) com mensagens pt-BR de [contracts/generate-api.md](./contracts/generate-api.md)
- [X] T006 [P] Implementar montador de prompt em `src/lib/prompt.ts`: instrução base de fidelidade estrutural (preservar layout, paredes, janelas, portas e perspectiva da câmera) + `promptFragment` do estilo + requisitos adicionais do usuário quando presentes (conforme research.md §7)
- [X] T007 Implementar cliente OpenRouter em `src/lib/openrouter.ts`: `fetch` para `https://openrouter.ai/api/v1/chat/completions` com `Authorization: Bearer process.env.OPENROUTER_API_KEY`, body `{ model: "sourceful/riverflow-v2.5-pro", modalities: ["image","text"], messages: [texto + image_url] }`, timeout de 120 s via `AbortSignal`, extração de `choices[0].message.images[0].image_url.url`; mapear falhas para erros tipados (`CONTENT_REJECTED`, `UPSTREAM_ERROR`, `UPSTREAM_TIMEOUT`) conforme o contrato (depende de T006)
- [X] T008 [P] Configurar layout raiz em `src/app/layout.tsx` e `src/app/globals.css`: `lang="pt-BR"`, metadata (título "Stylish Interior", descrição), fonte e estilos globais

**Checkpoint**: Fundação pronta — user stories podem começar

---

## Phase 3: User Story 1 - Aplicar um estilo pré-definido a uma foto do ambiente (Priority: P1) 🎯 MVP

**Goal**: Fluxo completo: upload da foto → escolha do estilo → "Aplicar estilo" → geração via OpenRouter → visualização antes/depois com preservação estrutural.

**Independent Test**: Enviar uma foto real de cômodo, selecionar um estilo, gerar e verificar o antes/depois com estrutura preservada (cenários V1 e V4 do [quickstart.md](./quickstart.md)).

### Implementation for User Story 1

- [X] T009 [US1] Implementar `POST /api/generate` em `src/app/api/generate/route.ts`: parse do JSON, revalidação server-side via `src/lib/validation.ts` (400), montagem do prompt via `src/lib/prompt.ts`, chamada via `src/lib/openrouter.ts`, respostas 200/400/422/502/504/500 exatamente conforme [contracts/generate-api.md](./contracts/generate-api.md); logar detalhes do upstream apenas no servidor
- [X] T010 [P] [US1] Criar componente `src/components/ImageUploader.tsx`: input de arquivo (clique e drag-and-drop), leitura via `FileReader.readAsDataURL`, validação local com `src/lib/validation.ts`, preview da foto, mensagem de erro clara com novo envio permitido (FR-001/FR-002/FR-003)
- [X] T011 [P] [US1] Criar componente `src/components/StyleSelector.tsx`: grade dos 8 estilos de `src/lib/styles.ts` como cards selecionáveis (nome + descrição, seleção única, estado visual do selecionado) (FR-004/FR-005)
- [X] T012 [P] [US1] Criar componente `src/components/GenerationProgress.tsx`: indicador indeterminado com mensagens de etapa e botão "Cancelar" (recebe callback de abort) (FR-009, edge case de cancelamento)
- [X] T013 [P] [US1] Criar componente `src/components/BeforeAfterView.tsx`: exibição comparativa antes/depois (lado a lado em desktop, empilhado em mobile) com rótulos "Antes"/"Depois" (FR-010) — download e refazer entram na US3
- [X] T014 [US1] Compor a página única em `src/app/page.tsx`: estado da sessão e máquina de estados do [data-model.md](./data-model.md) (`idle/generating/success/error`), botão "Aplicar estilo" habilitado só com foto válida + estilo (FR-007), chamada `fetch` ao `/api/generate` com `AbortController`, tratamento de erros preservando foto/estilo (FR-013), integração de todos os componentes (depende de T009–T013)
- [X] T015 [P] [US1] Testes unitários `tests/unit/validation.test.ts` (MIME, tamanho, data URL, styleId, limite de requisitos) e `tests/unit/styles.test.ts` (8 estilos, ids únicos, campos obrigatórios)
- [X] T016 [P] [US1] Teste unitário `tests/unit/generate-route.test.ts`: route handler com `fetch` global mockado cobrindo 200 (extração da imagem), 400 (cada código de validação), 422, 502 (resposta sem imagem e 5xx do upstream) e 504 (timeout)

**Checkpoint**: MVP funcional — validar com cenários V1 e V4 do quickstart.md

---

## Phase 4: User Story 2 - Informar requisitos adicionais de personalização (Priority: P2)

**Goal**: Campo opcional "Informe requisitos adicionais" incorporado ao prompt de geração.

**Independent Test**: Mesma foto + mesmo estilo, com e sem um requisito verificável (ex.: "sofá azul"); o resultado com requisito deve incorporá-lo (cenário V2 do quickstart.md).

### Implementation for User Story 2

- [X] T017 [P] [US2] Criar componente `src/components/AdditionalRequirements.tsx`: textarea rotulada "Informe requisitos adicionais", opcional, contador e limite de 1000 caracteres (FR-006)
- [X] T018 [US2] Integrar requisitos adicionais em `src/app/page.tsx`: adicionar ao estado da sessão, incluir `additionalRequirements` no payload do `POST /api/generate` apenas quando não vazio, preservar o texto em caso de erro (depende de T017)
- [X] T019 [P] [US2] Teste unitário `tests/unit/prompt.test.ts`: prompt contém instrução de fidelidade + fragmento do estilo; com requisitos → texto do usuário incluído; sem requisitos → prompt válido apenas com estilo

**Checkpoint**: US1 e US2 funcionais de forma independente

---

## Phase 5: User Story 3 - Refazer a geração e baixar o resultado (Priority: P3)

**Goal**: Gerar novas versões sem reenviar a foto e baixar a imagem gerada.

**Independent Test**: Após um resultado, trocar o estilo e gerar de novo sem novo upload; baixar e conferir que o arquivo corresponde ao "depois" (cenário V3 do quickstart.md).

### Implementation for User Story 3

- [X] T020 [US3] Implementar "refazer" em `src/app/page.tsx` e `src/components/BeforeAfterView.tsx`: após `success`, manter foto e permitir trocar estilo/requisitos e reacionar "Aplicar estilo" sem novo upload; nova foto enviada limpa o resultado (FR-011, transições do data-model)
- [X] T021 [US3] Adicionar botão de download em `src/components/BeforeAfterView.tsx`: salvar a data URL gerada como arquivo (âncora com `download`), nome derivado do arquivo original + sufixo do estilo (FR-012)

**Checkpoint**: Todas as user stories funcionais

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Acabamento visual, documentação e validação final

- [X] T022 [P] Polimento visual e responsividade em `src/app/page.tsx`, `src/app/globals.css` e componentes: layout mobile/desktop, estados de foco/hover, revisão de todos os textos em pt-BR
- [X] T023 [P] Criar `README.md` na raiz: descrição da aplicação, pré-requisitos, setup do `.env` (OPENROUTER_API_KEY), comandos `npm run dev`/`npm test`, aviso de custo do modelo
- [ ] T024 Executar a validação end-to-end completa do [quickstart.md](./quickstart.md) (cenários V1–V5) com chave real do OpenRouter e registrar os resultados
  - *Status 2026-07-16*: parcialmente validado sem chave real — V5 (contrato: 400 `INVALID_IMAGE`/`INVALID_STYLE`) e V4.2 (chave ausente → 502 `UPSTREAM_ERROR` com mensagem amigável) confirmados contra o dev server; página renderiza com os 8 estilos. **Pendente**: V1–V3 (geração real) exigem `OPENROUTER_API_KEY` preenchida no `.env` — executar manualmente após configurar a chave.

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: sem dependências
- **Foundational (Phase 2)**: depende do Setup — BLOQUEIA todas as user stories (T007 depende de T006)
- **User Stories (Phases 3–5)**: dependem da Phase 2
  - US2 (T018) e US3 (T020, T021) tocam `src/app/page.tsx`/`BeforeAfterView.tsx` criados na US1 → US1 primeiro; US2 e US3 são independentes entre si
- **Polish (Phase 6)**: depende das user stories desejadas concluídas (T024 exige tudo)

### User Story Dependencies

- **US1 (P1)**: apenas Foundational — independente
- **US2 (P2)**: Foundational + integra-se à página da US1 (T014); testável de forma independente via cenário V2
- **US3 (P3)**: Foundational + estende página/BeforeAfterView da US1; testável de forma independente via cenário V3; sem dependência da US2

### Within Each User Story

- Componentes [P] antes da composição da página (T014, T018, T020)
- Route handler (T009) pode andar em paralelo com componentes T010–T013
- Testes unitários podem ser escritos em paralelo à implementação correspondente

### Parallel Opportunities

- Phase 1: T003 em paralelo com T002
- Phase 2: T004, T005, T006, T008 todos em paralelo; T007 após T006
- Phase 3: T009, T010, T011, T012, T013 em paralelo; depois T014; T015 e T016 em paralelo
- Phase 4 ∥ Phase 5 (após US1): T017/T019 em paralelo com T021 (T018 e T020 tocam `page.tsx` — não paralelizar entre si)
- Phase 6: T022 e T023 em paralelo

---

## Parallel Example: User Story 1

```bash
# Após a Phase 2, lançar em paralelo:
Task: "Implementar POST /api/generate em src/app/api/generate/route.ts"
Task: "Criar componente src/components/ImageUploader.tsx"
Task: "Criar componente src/components/StyleSelector.tsx"
Task: "Criar componente src/components/GenerationProgress.tsx"
Task: "Criar componente src/components/BeforeAfterView.tsx"

# Em seguida (integração):
Task: "Compor a página única em src/app/page.tsx"

# Depois, em paralelo:
Task: "Testes unitários tests/unit/validation.test.ts e tests/unit/styles.test.ts"
Task: "Teste unitário tests/unit/generate-route.test.ts"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Phase 1: Setup (T001–T003)
2. Phase 2: Foundational (T004–T008) — bloqueia tudo
3. Phase 3: US1 (T009–T016)
4. **PARAR e VALIDAR**: cenários V1 e V4 do quickstart.md com chave real
5. Demo do MVP

### Incremental Delivery

1. Setup + Foundational → fundação pronta
2. US1 → validar V1/V4 → **MVP demonstrável**
3. US2 → validar V2 → personalização
4. US3 → validar V3 → refazer + download
5. Polish → validação completa V1–V5 (T024)

### Parallel Team Strategy

Com dois desenvolvedores, após a Phase 2: Dev A faz US1 backend (T009) + testes (T015/T016) enquanto Dev B faz os componentes (T010–T013); integração (T014) em conjunto; depois US2 (Dev A) ∥ US3 (Dev B).

---

## Notes

- Total: 24 tarefas (Setup 3, Foundational 5, US1 8, US2 3, US3 2, Polish 3)
- Sem persistência: nenhuma tarefa cria banco, storage ou autenticação — qualquer necessidade dessas é sinal de desvio do plano
- `OPENROUTER_API_KEY` só pode ser lida em código servidor (`route.ts`, `lib/openrouter.ts`)
- Commit após cada tarefa ou grupo lógico; checkpoints são pontos de validação independente
