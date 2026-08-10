# Implementation Plan: Stylish Interior — Redesenho de Interiores com IA

**Branch**: `001-ai-interior-redesign` | **Date**: 2026-07-16 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/001-ai-interior-redesign/spec.md`

## Summary

Aplicação web de página única ("Stylish Interior") em Next.js que permite ao usuário enviar a foto de um cômodo, escolher um estilo de design de interiores pré-definido, informar requisitos adicionais opcionais e gerar uma nova imagem do ambiente redecorado, exibindo o antes/depois. A geração de imagem é feita via OpenRouter usando o modelo **Sourceful: Riverflow V2.5 Pro** (`sourceful/riverflow-v2.5-pro`, edição de imagem: entrada texto+imagem → saída imagem). Não há persistência de dados: todo o estado vive no navegador durante a sessão; a chave do OpenRouter fica em arquivo `.env` e é usada exclusivamente no servidor (route handler do Next.js atuando como proxy).

## Technical Context

**Language/Version**: TypeScript 5.x / Node.js 20+ (LTS)

**Primary Dependencies**: Next.js 15.x (App Router), React 19, Tailwind CSS 4 (estilização); sem SDK adicional — chamadas ao OpenRouter via `fetch` nativo

**Storage**: N/A — sem persistência; estado em memória no cliente (imagens como data URLs base64); chave de API em `.env` (não versionado)

**Testing**: Vitest + React Testing Library (unidades: validação de arquivo, catálogo de estilos, montagem de prompt, route handler com fetch mockado); validação end-to-end manual via `quickstart.md`

**Target Platform**: Navegadores modernos (desktop e mobile); servidor Node.js (dev local via `next dev`; deploy em qualquer host Node/Vercel)

**Project Type**: Aplicação web de página única (frontend + route handler de API no mesmo projeto Next.js)

**Performance Goals**: Resultado da geração exibido em até 60 s em 95% dos casos (SC-002); UI responsiva com indicador de progresso durante a espera (FR-009)

**Constraints**: Upload até 10 MB (JPEG/PNG/WebP); imagem trafega como base64 (~13,3 MB após encode) — route handler deve aceitar payloads dessa ordem; chave `OPENROUTER_API_KEY` nunca exposta ao cliente; sem banco de dados, sem autenticação, sem armazenamento de arquivos

**Scale/Scope**: 1 página, 1 endpoint de API interno (`POST /api/generate`), catálogo estático de 8 estilos, ~5 componentes React

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

A constituição do projeto (`.specify/memory/constitution.md`) ainda é o template não preenchido — não há princípios ratificados que imponham gates. Na ausência de constituição, aplicam-se princípios gerais de simplicidade:

| Gate | Status | Observação |
|------|--------|------------|
| Simplicidade (mínimo de projetos/camadas) | ✅ PASS | Projeto único Next.js; sem backend separado, sem banco, sem fila |
| Sem abstrações especulativas | ✅ PASS | Sem SDK/ORM/repositórios; `fetch` direto ao OpenRouter em um módulo `lib/openrouter.ts` |
| Segredos fora do código e do cliente | ✅ PASS | `OPENROUTER_API_KEY` em `.env` (gitignored), lida apenas no servidor |

**Re-check pós-Fase 1**: ✅ PASS — o design (data-model, contrato único, estrutura de 1 app) não introduziu violações.

## Project Structure

### Documentation (this feature)

```text
specs/001-ai-interior-redesign/
├── plan.md              # This file (/speckit-plan command output)
├── research.md          # Phase 0 output (/speckit-plan command)
├── data-model.md        # Phase 1 output (/speckit-plan command)
├── quickstart.md        # Phase 1 output (/speckit-plan command)
├── contracts/           # Phase 1 output (/speckit-plan command)
│   └── generate-api.md
└── tasks.md             # Phase 2 output (/speckit-tasks command - NOT created by /speckit-plan)
```

### Source Code (repository root)

```text
.env                     # OPENROUTER_API_KEY (gitignored)
.env.example             # modelo do .env, versionado
next.config.ts
package.json
tsconfig.json

src/
├── app/
│   ├── layout.tsx           # layout raiz (metadata, fontes, globals)
│   ├── page.tsx             # a página única da aplicação
│   ├── globals.css
│   └── api/
│       └── generate/
│           └── route.ts     # POST /api/generate — proxy servidor → OpenRouter
├── components/
│   ├── ImageUploader.tsx    # upload + preview + validação de arquivo
│   ├── StyleSelector.tsx    # grade de estilos pré-definidos
│   ├── AdditionalRequirements.tsx  # campo "Informe requisitos adicionais"
│   ├── GenerationProgress.tsx      # indicador de progresso / cancelamento
│   └── BeforeAfterView.tsx  # comparação antes/depois + download + refazer
└── lib/
    ├── styles.ts            # catálogo estático de estilos + fragmentos de prompt
    ├── prompt.ts            # montagem do prompt (estilo + requisitos + fidelidade estrutural)
    ├── validation.ts        # regras de formato/tamanho da imagem (cliente e servidor)
    └── openrouter.ts        # chamada ao OpenRouter (chat/completions, modalities image)

tests/
└── unit/
    ├── validation.test.ts
    ├── prompt.test.ts
    ├── styles.test.ts
    └── generate-route.test.ts   # route handler com fetch mockado
```

**Structure Decision**: Projeto único Next.js App Router com `src/`. O frontend (página única em `src/app/page.tsx` + componentes) e o backend (route handler `src/app/api/generate/route.ts`) vivem no mesmo app — não há justificativa para separar frontend/backend dado que o único papel do servidor é proteger a chave de API e repassar a chamada ao OpenRouter.

## Complexity Tracking

Sem violações de constituição a justificar — tabela não aplicável.
