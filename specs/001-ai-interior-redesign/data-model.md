# Data Model: Stylish Interior — Redesenho de Interiores com IA

**Date**: 2026-07-16 | **Plan**: [plan.md](./plan.md)

Não há persistência: todas as entidades vivem em memória — no estado do cliente (React) durante a sessão ou no payload de request/response. Nenhum banco de dados, arquivo ou storage.

## Entities

### Style (catálogo estático — `lib/styles.ts`)

| Field | Type | Rules |
|-------|------|-------|
| `id` | `string` | Único, kebab-case (ex.: `scandinavian`); usado no contrato da API |
| `name` | `string` | Nome exibido na UI, em português (ex.: "Escandinavo") |
| `description` | `string` | Frase curta para o card de seleção |
| `promptFragment` | `string` | Descrição rica do estilo, em inglês, injetada no prompt do modelo |

Catálogo v1 (8 itens): `modern`, `minimalist`, `scandinavian`, `industrial`, `boho`, `classic`, `rustic`, `luxury-contemporary`.

### OriginalPhoto (estado do cliente)

| Field | Type | Rules |
|-------|------|-------|
| `dataUrl` | `string` | Data URL base64 (`data:image/<fmt>;base64,...`) produzida por `FileReader` |
| `fileName` | `string` | Nome original; base do nome no download do resultado |
| `mimeType` | `string` | Um de `image/jpeg`, `image/png`, `image/webp` (FR-001) |
| `sizeBytes` | `number` | ≤ 10 485 760 (10 MB) (FR-001/FR-002) |

Validação (cliente e servidor — `lib/validation.ts`): MIME permitido, tamanho ≤ 10 MB, data URL bem-formada. Falha → mensagem clara + novo envio permitido (FR-002).

### GenerationRequest (payload de `POST /api/generate`)

| Field | Type | Rules |
|-------|------|-------|
| `image` | `string` | Data URL da foto original; revalidada no servidor |
| `styleId` | `string` | Deve existir no catálogo (FR-005: exatamente um estilo) |
| `additionalRequirements` | `string?` | Opcional (FR-006); máx. 1 000 caracteres; texto livre |

### GenerationResult (resposta da API / estado do cliente)

| Field | Type | Rules |
|-------|------|-------|
| `image` | `string` | Data URL base64 da imagem gerada, exibida no "depois" e usada no download (FR-010/FR-012) |
| `model` | `string` | Slug do modelo usado (`sourceful/riverflow-v2.5-pro`) — informativo |

## Client Session State (página única)

```text
photo:        OriginalPhoto | null
styleId:      string | null
requirements: string ("" por padrão)
generation:   { status: 'idle' } 
            | { status: 'generating', abort: AbortController }
            | { status: 'success', result: GenerationResult }
            | { status: 'error', message: string }
```

### State transitions

```text
idle ──(foto válida + estilo selecionado + "Aplicar estilo")──▶ generating
generating ──(200 OK)──▶ success        # exibe antes/depois (FR-010)
generating ──(erro/timeout)──▶ error    # mensagem amigável; photo/styleId/requirements PRESERVADOS (FR-013)
generating ──(cancelar)──▶ idle         # aborta fetch; seleções preservadas
success ──(trocar estilo/requisitos + "Aplicar estilo")──▶ generating   # sem reenviar foto (FR-011)
error ──("Tentar novamente")──▶ generating
qualquer ──(nova foto enviada)──▶ idle  # substitui photo, limpa resultado
```

Regra de habilitação do botão "Aplicar estilo" (FR-007): habilitado ⟺ `photo !== null ∧ styleId !== null ∧ generation.status !== 'generating'`.
