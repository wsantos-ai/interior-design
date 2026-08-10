# Quickstart: Stylish Interior — validação end-to-end

**Date**: 2026-07-16 | **Plan**: [plan.md](./plan.md) | **Contrato**: [contracts/generate-api.md](./contracts/generate-api.md)

Guia para rodar a aplicação e validar as user stories do [spec.md](./spec.md). Não contém código de implementação.

## Prerequisites

- Node.js 20+ e npm
- Conta no [OpenRouter](https://openrouter.ai) com créditos e uma API key (o modelo `sourceful/riverflow-v2.5-pro` é pago por imagem gerada)
- Uma foto real de um cômodo (JPEG/PNG/WebP, ≤ 10 MB) para os testes

## Setup

```bash
npm install
copy .env.example .env    # (Windows) — ou: cp .env.example .env
# editar .env e preencher: OPENROUTER_API_KEY=sk-or-...
```

## Run

```bash
npm run dev
# abrir http://localhost:3000
```

Testes unitários:

```bash
npm test    # Vitest: validação, prompt, catálogo, route handler mockado
```

## Validation scenarios

### V1 — Fluxo principal (User Story 1 / P1)

1. Abra a página, envie a foto do cômodo → **esperado**: preview exibido, grade com 8 estilos disponível, botão "Aplicar estilo" desabilitado até selecionar um estilo.
2. Selecione um estilo (ex.: Escandinavo) e clique em "Aplicar estilo" → **esperado**: indicador de progresso com opção de cancelar; em até ~60 s, visualização antes/depois.
3. Compare as imagens → **esperado**: mesma estrutura do cômodo (paredes, janelas, portas, perspectiva) com decoração no estilo escolhido.

### V2 — Requisitos adicionais (User Story 2 / P2)

1. Com a mesma foto e estilo, preencha "Informe requisitos adicionais" com algo verificável (ex.: "sofá azul") e clique em "Aplicar estilo" → **esperado**: resultado incorpora o requisito.
2. Repita com o campo vazio → **esperado**: geração normal apenas com o estilo.

### V3 — Refazer e baixar (User Story 3 / P3)

1. Após um resultado, troque o estilo e clique em "Aplicar estilo" → **esperado**: nova geração sem reenviar a foto.
2. Clique em baixar → **esperado**: arquivo de imagem salvo corresponde ao "depois" exibido.

### V4 — Erros e limites (Edge cases / FR-002, FR-013)

1. Envie um PDF ou arquivo > 10 MB → **esperado**: mensagem "A imagem deve ser JPEG, PNG ou WebP com até 10 MB."; novo envio permitido.
2. Remova/invalide a `OPENROUTER_API_KEY` no `.env`, reinicie e gere → **esperado**: "Falha ao gerar a imagem. Tente novamente em instantes."; foto, estilo e requisitos preservados; botão de tentar novamente funcional.
3. Durante uma geração, clique em cancelar → **esperado**: volta ao estado anterior com seleções preservadas.

### V5 — Contrato da API (opcional, via curl)

```bash
curl -s -X POST http://localhost:3000/api/generate \
  -H "Content-Type: application/json" \
  -d '{"image":"data:text/plain;base64,AAA","styleId":"scandinavian"}'
# esperado: HTTP 400 {"error":{"code":"INVALID_IMAGE", ...}}
```

## Success criteria spot-check

- SC-001: cronometrar o fluxo V1 completo → < 3 min.
- SC-002: cronometrar do clique ao resultado → ≤ 60 s na maioria das execuções.
- SC-004/SC-006: avaliar visualmente preservação estrutural (V1.3) e atendimento do requisito (V2.1) em algumas amostras.
