# API Contract: POST /api/generate

**Date**: 2026-07-16 | **Plan**: [../plan.md](../plan.md) | **Data model**: [../data-model.md](../data-model.md)

Único endpoint da aplicação. Proxy server-side: valida a entrada, monta o prompt (estilo + requisitos + fidelidade estrutural) e chama o OpenRouter (`sourceful/riverflow-v2.5-pro`). A chave `OPENROUTER_API_KEY` é usada apenas aqui.

## Request

`POST /api/generate` — `Content-Type: application/json`

```jsonc
{
  "image": "data:image/jpeg;base64,/9j/4AAQ...",   // obrigatório; JPEG/PNG/WebP; ≤ 10 MB decodificado
  "styleId": "scandinavian",                        // obrigatório; id existente no catálogo
  "additionalRequirements": "paredes verde-oliva"   // opcional; ≤ 1000 caracteres
}
```

## Responses

### 200 OK — geração bem-sucedida

```jsonc
{
  "image": "data:image/png;base64,iVBORw0...",  // imagem gerada (data URL)
  "model": "sourceful/riverflow-v2.5-pro"
}
```

### 400 Bad Request — entrada inválida (FR-002)

Corpo JSON de erro (formato comum a todos os erros):

```jsonc
{
  "error": {
    "code": "INVALID_IMAGE",   // ver tabela de códigos
    "message": "A imagem deve ser JPEG, PNG ou WebP com até 10 MB."  // pt-BR, exibível ao usuário
  }
}
```

### Error codes

| HTTP | `code` | Quando | Mensagem exibida (pt-BR) |
|------|--------|--------|--------------------------|
| 400 | `INVALID_IMAGE` | Data URL malformada, MIME não permitido ou > 10 MB | "A imagem deve ser JPEG, PNG ou WebP com até 10 MB." |
| 400 | `INVALID_STYLE` | `styleId` ausente ou fora do catálogo | "Selecione um estilo válido." |
| 400 | `REQUIREMENTS_TOO_LONG` | `additionalRequirements` > 1000 chars | "Os requisitos adicionais devem ter no máximo 1000 caracteres." |
| 422 | `CONTENT_REJECTED` | Moderação do upstream recusou o conteúdo (FR-014) | "Não foi possível atender a esses requisitos. Ajuste o texto e tente novamente." |
| 502 | `UPSTREAM_ERROR` | OpenRouter retornou erro (5xx, resposta sem imagem, 401/402 de chave/créditos) | "Falha ao gerar a imagem. Tente novamente em instantes." |
| 504 | `UPSTREAM_TIMEOUT` | Sem resposta do OpenRouter em 120 s | "A geração demorou demais. Tente novamente." |
| 500 | `INTERNAL_ERROR` | Erro inesperado no servidor | "Erro inesperado. Tente novamente." |

Detalhes técnicos do upstream (status, corpo) são logados no servidor, nunca repassados ao cliente. Em qualquer erro, o cliente preserva foto, estilo e requisitos e oferece nova tentativa (FR-013).

## Upstream call (referência)

`POST https://openrouter.ai/api/v1/chat/completions` com `Authorization: Bearer $OPENROUTER_API_KEY`:

```jsonc
{
  "model": "sourceful/riverflow-v2.5-pro",
  "modalities": ["image"],
  "messages": [{
    "role": "user",
    "content": [
      { "type": "text", "text": "<prompt montado por lib/prompt.ts>" },
      { "type": "image_url", "image_url": { "url": "<data URL da foto original>" } }
    ]
  }]
}
```

Imagem gerada esperada em `choices[0].message.images[0].image_url.url` (data URL). Ausência desse campo em resposta 200 → tratar como `UPSTREAM_ERROR`.
