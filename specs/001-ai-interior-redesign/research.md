# Research: Stylish Interior — Redesenho de Interiores com IA

**Date**: 2026-07-16 | **Plan**: [plan.md](./plan.md)

Todas as incógnitas do Technical Context foram resolvidas. Decisões abaixo.

## 1. Modelo de edição de imagem no OpenRouter

**Decision**: Usar o modelo `sourceful/riverflow-v2.5-pro` via endpoint `POST https://openrouter.ai/api/v1/chat/completions`.

**Rationale**: Escolha explícita do usuário ("Sourceful: Riverflow V2.5 Pro"). Verificado na API pública do OpenRouter (`GET /api/v1/models?output_modalities=image`, consultado em 2026-07-16):

- **Slug**: `sourceful/riverflow-v2.5-pro`
- **Modalidades**: entrada `text, image` → saída `image` (modelo de edição de imagem — exatamente o caso de uso: foto do cômodo + instrução de estilo → imagem editada)
- **Preço**: ~US$ 0,0000311 por token de imagem de saída
- Observação: modelos com saída de imagem **não aparecem** na listagem padrão `GET /api/v1/models`; é preciso filtrar por `output_modalities=image`.

**Alternatives considered**:
- `sourceful/riverflow-v2.5-fast` — ~7× mais barato, porém qualidade inferior; o requisito de fidelidade (FR-008, SC-004) favorece o Pro. Pode virar fallback/config futura.
- `google/gemini-2.5-flash-image` (Nano Banana) — bom em edição, mas o usuário especificou Riverflow V2.5 Pro.

## 2. Formato da chamada de geração (OpenRouter image editing)

**Decision**: Chamada `chat/completions` com `modalities: ["image", "text"]` e mensagem multimodal contendo o prompt de texto e a foto original como `image_url` (data URL base64):

```jsonc
{
  "model": "sourceful/riverflow-v2.5-pro",
  "modalities": ["image", "text"],
  "messages": [{
    "role": "user",
    "content": [
      { "type": "text", "text": "<prompt: estilo + requisitos + instruções de fidelidade>" },
      { "type": "image_url", "image_url": { "url": "data:image/jpeg;base64,..." } }
    ]
  }]
}
```

A imagem gerada retorna em `choices[0].message.images[0].image_url.url` como data URL base64.

**Rationale**: É o formato documentado do OpenRouter para geração/edição de imagem (API unificada compatível com OpenAI, campo `images` na mensagem do assistant). Data URLs eliminam qualquer necessidade de armazenar arquivos (requisito: sem persistência).

**Alternatives considered**: Upload da imagem para storage + URL pública — rejeitado, exige persistência e infraestrutura extra.

## 3. Framework e versões

**Decision**: Next.js 15.x (App Router) + React 19 + TypeScript 5 + Tailwind CSS 4, scaffold via `create-next-app` com diretório `src/`.

**Rationale**: Next.js foi especificado pelo usuário. App Router é o padrão atual; route handlers (`app/api/*/route.ts`) permitem o proxy server-side da chave de API na mesma aplicação. Tailwind é o default do scaffold e suficiente para uma página única bem apresentada.

**Alternatives considered**: Pages Router — rejeitado (legado; API routes do Pages Router têm limite de body de 4 MB por padrão, insuficiente para fotos de 10 MB em base64). Server Actions — rejeitado (limite default de body de 1 MB; route handler não impõe limite e dá controle explícito de status HTTP para o contrato de erros).

## 4. Trânsito da imagem cliente → servidor

**Decision**: O cliente lê o arquivo com `FileReader.readAsDataURL`, valida formato/tamanho localmente e envia JSON `{ image, styleId, additionalRequirements }` ao `POST /api/generate`. O servidor revalida (defesa em profundidade) antes de chamar o OpenRouter.

**Rationale**: Base64 em JSON é o caminho mais simples sem storage; 10 MB → ~13,3 MB de payload, aceito por route handlers do App Router (sem limite default). A revalidação no servidor cobre FR-002 mesmo com cliente adulterado.

**Alternatives considered**: `multipart/form-data` com `FormData` — funcionalmente equivalente; base64 escolhido porque a imagem já precisa estar em data URL para o payload do OpenRouter, evitando conversão dupla.

## 5. Gestão da chave de API

**Decision**: `OPENROUTER_API_KEY` em arquivo `.env` na raiz (carregado nativamente pelo Next.js), lido apenas em código servidor (`process.env` dentro do route handler / `lib/openrouter.ts`). `.env` no `.gitignore`; `.env.example` versionado documentando a variável. Sem prefixo `NEXT_PUBLIC_` (garante que nunca vaza para o bundle do cliente).

**Rationale**: Requisito explícito do usuário (".env"). Next.js carrega `.env` automaticamente sem dependência extra (dotenv embutido).

**Alternatives considered**: `.env.local` — é a convenção Next.js para segredos locais, mas o usuário pediu `.env`; ambos são carregados e gitignored no scaffold padrão, então atender ao pedido literal não tem custo.

## 6. Timeout, progresso e cancelamento

**Decision**: Timeout de 120 s na chamada servidor→OpenRouter (`AbortSignal.timeout`); no cliente, `AbortController` ligado ao botão "Cancelar" e ao progresso indeterminado (spinner + mensagens de etapa). Falha/timeout → mapeados para o contrato de erros (ver [contracts/generate-api.md](./contracts/generate-api.md)) preservando o estado do formulário (FR-013).

**Rationale**: Edição de imagem no Riverflow Pro pode levar dezenas de segundos; 120 s cobre o p99 sem prender o usuário indefinidamente. Progresso real (percentual) não está disponível na API — indicador indeterminado com etapas é o padrão honesto.

**Alternatives considered**: Streaming/polling com job assíncrono — rejeitado; exigiria persistência de jobs, violando a restrição "sem persistência".

## 7. Catálogo de estilos e montagem de prompt

**Decision**: Catálogo estático em `lib/styles.ts` com 8 estilos: Moderno, Minimalista, Escandinavo, Industrial, Boho, Clássico, Rústico, Contemporâneo Luxo. Cada estilo tem `id`, `name`, `description` e `promptFragment` (descrição rica do estilo em inglês para o modelo). `lib/prompt.ts` compõe: instrução base de fidelidade estrutural (preservar layout, paredes, janelas, portas, perspectiva da câmera) + fragmento do estilo + requisitos adicionais do usuário (quando houver).

**Rationale**: Atende FR-004/FR-005/FR-008 sem banco de dados. Prompt em inglês tende a performar melhor em modelos de imagem; a UI permanece em português. Instrução de fidelidade explícita é a alavanca principal para SC-004 (85% de preservação estrutural).

**Alternatives considered**: Estilos configuráveis via CMS/JSON remoto — rejeitado (persistência/infra desnecessária para v1).

## 8. Moderação de requisitos adicionais (FR-014)

**Decision**: Confiar na moderação nativa do OpenRouter/modelo: erros 403 de moderação do upstream são mapeados para resposta 422 com mensagem amigável em português. Sem camada própria de filtro na v1.

**Rationale**: OpenRouter aplica moderação dos provedores; duplicar filtragem local (listas de palavras) gera falsos positivos e custo de manutenção sem ganho claro para v1.

**Alternatives considered**: Chamada prévia a um modelo de moderação — rejeitado para v1 (custo/latência extra); pode ser adicionado depois sem mudança de contrato.

## 9. Estratégia de testes

**Decision**: Vitest + React Testing Library para unidades (validação de arquivo, montagem de prompt, catálogo, route handler com `fetch` mockado). Validação end-to-end manual guiada por [quickstart.md](./quickstart.md) (a chamada real ao OpenRouter custa dinheiro e leva ~1 min — inadequada para CI da v1).

**Rationale**: Cobre a lógica determinística com testes rápidos; o comportamento do modelo de IA é validado por amostragem manual (SC-004/SC-006 são critérios avaliados por amostragem, por definição).

**Alternatives considered**: Playwright E2E com OpenRouter mockado — valor marginal para 1 página na v1; candidato a evolução.
