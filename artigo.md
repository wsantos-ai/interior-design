# Como desenvolvi o Stylish Interior: um app de redecoração de ambientes com IA

Nas últimas semanas me dediquei a um projeto pessoal que misturava dois interesses: interiores/decoração e o que dá pra fazer hoje com modelos de IA generativa de imagem. O resultado foi o **Stylish Interior**, uma aplicação web simples com uma proposta direta:

> O usuário envia a foto de um cômodo (quarto, cozinha, escritório...), escolhe um estilo de decoração pronto, opcionalmente descreve requisitos específicos, clica em "Aplicar estilo" — e recebe uma nova imagem do mesmo ambiente redecorado, com um comparativo antes/depois.

Compartilho aqui como pensei o projeto e como ele foi construído, do problema até a arquitetura técnica.

## 1. Comecei pela especificação, não pelo código

Antes de escrever uma linha de código, defini o problema em forma de especificação: quem usa, o que precisa acontecer, e como saber se funcionou. Estruturei em user stories priorizadas:

- **P1 — Aplicar um estilo pré-definido**: o fluxo núcleo. Sem ele, não há produto. Envia foto → escolhe estilo → gera → compara antes/depois.
- **P2 — Requisitos adicionais**: um campo de texto livre ("paredes em tom verde-oliva", "manter a estante atual") para personalizar o resultado além do estilo escolhido.
- **P3 — Refazer e baixar**: gerar novas variações sem reenviar a foto, e exportar o resultado.

Cada story tinha critérios de aceitação claros e um "teste independente" — como validar aquele pedaço isoladamente. Isso me obrigou a pensar em casos de borda antes de codar: arquivo que não é imagem, imagem grande demais, geração que falha, requisitos contraditórios com o estilo escolhido, conteúdo impróprio no campo de texto.

Também defini métricas de sucesso mensuráveis — por exemplo, 95% das gerações precisavam entregar o resultado em até 60 segundos, e pelo menos 85% das imagens geradas deveriam preservar a estrutura original do ambiente (paredes, janelas, portas, perspectiva) de forma reconhecível. Ter esses números desde o início ajuda a validar decisões técnicas depois, em vez de discutir "achismo".

## 2. Decisões de arquitetura: simplicidade antes de tudo

Com o problema claro, defini as restrições técnicas. O princípio guia foi simplicidade radical — resistir à tentação de over-engineering em um projeto que não precisa disso:

- **Sem banco de dados, sem autenticação.** O uso é anônimo e sem histórico entre sessões. Toda a foto e o resultado vivem em memória no navegador enquanto a página está aberta.
- **Um único projeto Next.js**, sem separar frontend e backend em serviços distintos. O "backend" é só um route handler (`/api/generate`) que atua como proxy.
- **Por que um proxy no servidor?** Porque a chamada de geração de imagem usa uma API paga (OpenRouter, com o modelo Sourceful Riverflow V2.5 Pro) e a chave de API **nunca** pode ser exposta no navegador. O servidor Next.js recebe a requisição do cliente, injeta a chave por trás e repassa para o provedor de IA — o cliente nunca vê a credencial.
- **Sem SDKs extras.** A chamada ao OpenRouter é feita com `fetch` nativo, encapsulada em um único módulo (`lib/openrouter.ts`). Menos dependências, menos superfície de erro.

Esse tipo de decisão — o que **não** construir — costuma valer mais do que a escolha de qual framework usar.

## 3. Como o app é organizado

A estrutura final ficou bem enxuta:

```
src/
├── app/
│   ├── page.tsx                 → a página única da aplicação
│   └── api/generate/route.ts    → proxy servidor → OpenRouter
├── components/
│   ├── ImageUploader.tsx        → upload, preview e validação
│   ├── StyleSelector.tsx        → grade de estilos pré-definidos
│   ├── AdditionalRequirements.tsx
│   ├── GenerationProgress.tsx   → indicador de progresso
│   └── BeforeAfterView.tsx      → comparação antes/depois + download
└── lib/
    ├── styles.ts       → catálogo de estilos + fragmentos de prompt
    ├── prompt.ts        → montagem do prompt final (estilo + requisitos)
    ├── validation.ts    → regras de imagem (cliente e servidor)
    └── openrouter.ts    → chamada à API de geração
```

Um detalhe que considero central: a **construção do prompt** é isolada em seu próprio módulo (`lib/prompt.ts`). Cada estilo do catálogo carrega um fragmento de prompt específico, que é combinado com os requisitos adicionais do usuário e com uma instrução explícita de preservar a estrutura do ambiente (layout, aberturas, perspectiva). Separar essa lógica facilita testar a qualidade do prompt de forma isolada, sem depender de chamar a API de verdade.

## 4. Testando sem gastar créditos de API

Como cada chamada ao modelo de imagem tem custo, a estratégia de testes evitou depender da API real:

- Testes unitários (Vitest + React Testing Library) cobrindo validação de arquivo, catálogo de estilos, montagem de prompt e o route handler — este último com o `fetch` **mockado**.
- Validação end-to-end manual guiada por um roteiro de "quickstart", rodando o fluxo completo com casos reais antes de considerar a feature pronta.

Isso permite ter confiança na lógica de negócio (o que vai no prompt, como valida o arquivo, como trata erro) sem custo de execução em cada rodada de CI.

## 5. Principais aprendizados

- **Especificar antes de codar economiza retrabalho.** Definir user stories priorizadas e critérios de aceite tornou óbvio o que era MVP (P1) e o que podia esperar (P3).
- **Simplicidade é uma escolha ativa.** Foi tentador considerar banco de dados ou autenticação "para o futuro" — mas nada disso era necessário para validar a proposta de valor, então ficou de fora.
- **Segredos de API pedem uma camada de servidor, mesmo em um projeto simples.** Um route handler de poucas linhas resolve isso sem precisar de um backend separado.
- **Prompt engineering merece ser tratado como código**: isolado, testável e versionado — não uma string solta espalhada pela UI.

Foi um projeto pequeno em escopo, mas que exercitou disciplina de produto (spec clara, prioridades, métricas) e boas práticas de engenharia (separação de responsabilidades, segurança de credenciais, testes sem dependência de custo externo).

Se você também está brincando com geração de imagem via IA ou tem curiosidade sobre a arquitetura, comenta aqui — tenho prazer em trocar ideia!

#IA #InteligenciaArtificial #NextJS #DesenvolvimentoWeb #ProductDevelopment #GenerativeAI
