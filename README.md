# 🛋️ Stylish Interior

Aplicação web de página única que transforma o interior de ambientes com Inteligência Artificial: envie a foto de um cômodo (quarto, cozinha, escritório…), escolha um estilo de design de interiores, informe requisitos adicionais opcionais e veja o **antes e depois** do ambiente redecorado.

A geração de imagem usa a [Gemini API do Google AI Studio](https://ai.google.dev/gemini-api/docs/image-generation) (Interactions API) com o modelo **Gemini 3.1 Flash Lite Image** (`gemini-3.1-flash-lite-image`). Não há persistência: as imagens existem apenas durante a sessão do navegador.

## Pré-requisitos

- Node.js 20+
- Conta Google com faturamento habilitado no projeto do Google Cloud vinculado à chave, e uma [API key do AI Studio](https://aistudio.google.com/apikey)

> ⚠️ **Custo**: cada geração é cobrada pela Gemini API (modelo pago). Consulte o preço atual na [página do modelo](https://ai.google.dev/gemini-api/docs/image-generation).
>
> ⚠️ **Acesso**: a Interactions API é recente e pode exigir que a "Generative Language API" esteja habilitada no projeto do Google Cloud associado à chave, além do faturamento configurado. Um erro `403 permission_denied` ao gerar geralmente indica pendência de configuração da conta/projeto, não um problema no código — verifique no [Google Cloud Console](https://console.cloud.google.com/) e no [AI Studio](https://aistudio.google.com/apikey).

## Setup

```bash
npm install
```

Copie o modelo de variáveis de ambiente e preencha sua chave:

```bash
copy .env.example .env    # Windows (cp .env.example .env no Linux/macOS)
```

```dotenv
# .env
GEMINI_API_KEY=AIza...
```

A chave é usada apenas no servidor (route handler) e nunca chega ao navegador. O `.env` está no `.gitignore` — não o versione.

## Executar

```bash
npm run dev
# http://localhost:3000
```

Build de produção:

```bash
npm run build && npm start
```

## Testes

```bash
npm test    # Vitest: validação, catálogo de estilos, prompt e route handler (fetch mockado)
```

## Stack

- Next.js 15 (App Router) + React 19 + TypeScript
- Tailwind CSS 4
- Gemini API (`POST /v1beta/interactions`, header `x-goog-api-key`, `response_format: [{ type: "image" }]`)

## Documentação da feature

Especificação, plano, contrato da API e guia de validação end-to-end em [`specs/001-ai-interior-redesign/`](specs/001-ai-interior-redesign/) — em particular o [quickstart.md](specs/001-ai-interior-redesign/quickstart.md) com os cenários de validação V1–V5.

> Nota: os documentos em `specs/001-ai-interior-redesign/` ainda referenciam o OpenRouter/Riverflow (integração original do projeto, substituída pela Gemini API). O código-fonte e este README refletem a integração atual.

## Autor

<a href="https://github.com/wsantos-ai">
  <img style="border-radius: 50%;" src="https://avatars.githubusercontent.com/u/179779189?v=4" width="80px;" alt="Wellington Santos"/>
</a>

**Wellington Santos**

[![LinkedIn](https://img.shields.io/badge/-Wellington--Santos-blue?style=flat-square&logo=Linkedin&logoColor=white)](https://www.linkedin.com/in/wellington-lima-dos-santos-13343143/)
[![Email](https://img.shields.io/badge/-me@wellington--santos.com-c14438?style=flat-square&logo=Gmail&color=11ab3a&logoColor=white)](mailto:me@wellington-santos.com)
