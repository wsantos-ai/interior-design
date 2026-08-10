# 🛋️ Stylish Interior

Aplicação web de página única que transforma o interior de ambientes com Inteligência Artificial: envie a foto de um cômodo (quarto, cozinha, escritório…), escolha um estilo de design de interiores, informe requisitos adicionais opcionais e veja o **antes e depois** do ambiente redecorado.

A geração de imagem usa o [OpenRouter](https://openrouter.ai) com o modelo **Sourceful: Riverflow V2.5 Pro** (`sourceful/riverflow-v2.5-pro`). Não há persistência: as imagens existem apenas durante a sessão do navegador.

## Pré-requisitos

- Node.js 20+
- Conta no OpenRouter com créditos e uma [API key](https://openrouter.ai/settings/keys)

> ⚠️ **Custo**: cada geração é cobrada pelo OpenRouter (modelo pago por token de imagem). Consulte o preço atual na página do modelo.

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
OPENROUTER_API_KEY=sk-or-...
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
- OpenRouter (`POST /api/v1/chat/completions`, `modalities: ["image"]`)

## Documentação da feature

Especificação, plano, contrato da API e guia de validação end-to-end em [`specs/001-ai-interior-redesign/`](specs/001-ai-interior-redesign/) — em particular o [quickstart.md](specs/001-ai-interior-redesign/quickstart.md) com os cenários de validação V1–V5.

---

## Autor

<a href="https://github.com/wsantos-ai">
  <img style="border-radius: 50%;" src="https://avatars.githubusercontent.com/u/179779189?v=4" width="80px;" alt="Wellington Santos"/>
</a>

**Wellington Santos**

[![LinkedIn](https://img.shields.io/badge/-Wellington--Santos-blue?style=flat-square&logo=Linkedin&logoColor=white)](https://www.linkedin.com/in/wellington-lima-dos-santos-13343143/)
[![Email](https://img.shields.io/badge/-me@wellington--santos.com-c14438?style=flat-square&logo=Gmail&color=11ab3a&logoColor=white)](mailto:me@wellington-santos.com)
