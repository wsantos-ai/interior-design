# Feature Specification: Stylish Interior — Redesenho de Interiores com IA

**Feature Branch**: `001-ai-interior-redesign`

**Created**: 2026-07-16

**Status**: Draft

**Input**: User description: "Desenvolver uma aplicação chamada \"Stylish interior\" para alterar o interior de ambientes com Inteligência artificial. A ideia é que o usuário suba uma foto de uma cômodo de sua casa ou escritório — seja quarto, cozinha ou escritório - e escolha um estilo de design de interiores pré-definidos. Caso tenha requisitos específicos, você pode informá-los em \"Informe requisitos adicionais\". Ao clicar no botão \"Aplicar estilo\" o sistema faz os ajustes necessários para gerar uma nova imagem com os requisitos solicitados de forma fidedigna. Após a geração, o sistema deve mostrar o antes e o depois do ambiente alterado."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Aplicar um estilo pré-definido a uma foto do ambiente (Priority: P1)

O usuário envia uma foto de um cômodo da sua casa ou escritório (quarto, cozinha, escritório etc.), escolhe um dos estilos de design de interiores pré-definidos e clica em "Aplicar estilo". O sistema gera uma nova imagem do mesmo ambiente redecorado no estilo escolhido, preservando de forma fidedigna a estrutura do cômodo (paredes, janelas, portas, perspectiva). Ao final, o usuário visualiza o antes e o depois do ambiente.

**Why this priority**: É o núcleo da proposta de valor da aplicação. Sem esse fluxo completo — enviar foto, escolher estilo, gerar e comparar — o produto não existe. Sozinho, já constitui um MVP demonstrável.

**Independent Test**: Pode ser testado integralmente enviando uma foto de um cômodo real, selecionando um estilo e verificando que a imagem gerada mantém a estrutura do ambiente com a nova decoração, exibida em comparação antes/depois.

**Acceptance Scenarios**:

1. **Given** que o usuário está na tela inicial, **When** ele envia uma foto válida de um cômodo, **Then** o sistema exibe uma pré-visualização da foto e disponibiliza a lista de estilos pré-definidos para seleção.
2. **Given** uma foto enviada e um estilo selecionado, **When** o usuário clica em "Aplicar estilo", **Then** o sistema exibe um indicador de progresso e, ao concluir, apresenta a imagem gerada junto da foto original em uma visualização antes/depois.
3. **Given** uma foto enviada e nenhum estilo selecionado, **When** o usuário tenta clicar em "Aplicar estilo", **Then** o botão permanece desabilitado ou o sistema orienta o usuário a selecionar um estilo antes de prosseguir.
4. **Given** um resultado gerado, **When** o usuário compara o antes e o depois, **Then** a imagem gerada preserva a estrutura do ambiente original (layout, aberturas, perspectiva), alterando apenas a decoração conforme o estilo escolhido.

---

### User Story 2 - Informar requisitos adicionais de personalização (Priority: P2)

Antes de aplicar o estilo, o usuário descreve preferências específicas em um campo opcional "Informe requisitos adicionais" (por exemplo: "paredes em tom verde-oliva", "manter a estante atual", "adicionar plantas"). A imagem gerada reflete tanto o estilo escolhido quanto esses requisitos.

**Why this priority**: Aumenta significativamente a utilidade e a fidelidade do resultado ao gosto do usuário, mas o produto funciona sem isso — por isso vem depois do fluxo principal.

**Independent Test**: Pode ser testado enviando a mesma foto duas vezes com o mesmo estilo, uma sem requisitos e outra com um requisito claro (ex.: "sofá azul"), e verificando que o segundo resultado incorpora o requisito informado.

**Acceptance Scenarios**:

1. **Given** uma foto enviada e um estilo selecionado, **When** o usuário preenche "Informe requisitos adicionais" com uma instrução específica e clica em "Aplicar estilo", **Then** a imagem gerada reflete o estilo escolhido e incorpora o requisito informado.
2. **Given** o campo de requisitos adicionais vazio, **When** o usuário clica em "Aplicar estilo", **Then** a geração ocorre normalmente considerando apenas o estilo pré-definido.

---

### User Story 3 - Refazer a geração e baixar o resultado (Priority: P3)

Após visualizar o antes/depois, o usuário pode gerar uma nova versão — escolhendo outro estilo ou ajustando os requisitos adicionais — sem precisar reenviar a foto, e pode baixar a imagem gerada para uso próprio.

**Why this priority**: Melhora a experiência e a conversão (o usuário raramente acerta o estilo ideal na primeira tentativa e quer guardar o resultado), mas não é indispensável para validar a proposta.

**Independent Test**: Pode ser testado gerando um resultado, trocando o estilo, gerando novamente sem reenviar a foto e baixando a imagem final, verificando que o arquivo baixado corresponde ao resultado exibido.

**Acceptance Scenarios**:

1. **Given** um resultado exibido em antes/depois, **When** o usuário seleciona outro estilo e clica em "Aplicar estilo", **Then** o sistema gera um novo resultado a partir da mesma foto original, sem exigir novo envio.
2. **Given** um resultado exibido, **When** o usuário aciona a opção de download, **Then** a imagem gerada é salva no dispositivo do usuário em um formato de imagem comum.

---

### Edge Cases

- O que acontece quando o usuário envia um arquivo que não é imagem (PDF, vídeo) ou uma imagem corrompida? O sistema deve rejeitar o arquivo com mensagem clara e permitir novo envio.
- O que acontece quando a imagem excede o tamanho máximo permitido? O sistema deve informar o limite e orientar o usuário.
- O que acontece quando a foto enviada não é de um ambiente interno (ex.: paisagem, retrato de pessoa)? O sistema deve gerar o melhor resultado possível ou avisar que o resultado pode não ser satisfatório.
- O que acontece quando a geração falha (indisponibilidade do serviço, erro inesperado)? O sistema deve exibir mensagem amigável e oferecer nova tentativa, sem perder a foto e as seleções do usuário.
- O que acontece quando a geração demora além do esperado? O sistema deve manter o indicador de progresso visível e permitir cancelar.
- O que acontece se o usuário informar requisitos adicionais contraditórios ao estilo escolhido (ex.: estilo minimalista + "adicionar muitos ornamentos")? O sistema prioriza atender aos requisitos do usuário dentro do possível, sem falhar.
- O que acontece se o usuário informar conteúdo impróprio nos requisitos adicionais? O sistema deve recusar a solicitação com mensagem adequada.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: O sistema MUST permitir que o usuário envie uma foto de um ambiente interno nos formatos de imagem mais comuns (JPEG, PNG, WebP), com limite máximo de 10 MB por arquivo.
- **FR-002**: O sistema MUST validar o arquivo enviado (formato e tamanho) e exibir mensagem de erro clara quando o arquivo for inválido, permitindo novo envio.
- **FR-003**: O sistema MUST exibir uma pré-visualização da foto enviada antes da geração.
- **FR-004**: O sistema MUST oferecer um catálogo de estilos de design de interiores pré-definidos (mínimo de 6 estilos, ex.: Moderno, Minimalista, Escandinavo, Industrial, Boho, Clássico), cada um com nome e representação visual que ajude o usuário a escolher.
- **FR-005**: O sistema MUST permitir a seleção de exatamente um estilo por geração.
- **FR-006**: O sistema MUST disponibilizar um campo de texto opcional rotulado "Informe requisitos adicionais" para o usuário descrever preferências específicas.
- **FR-007**: O sistema MUST disponibilizar o botão "Aplicar estilo", habilitado somente quando houver uma foto válida enviada e um estilo selecionado.
- **FR-008**: Ao acionar "Aplicar estilo", o sistema MUST gerar uma nova imagem do ambiente que aplique o estilo selecionado e os requisitos adicionais informados, preservando de forma fidedigna a estrutura do cômodo original (layout, paredes, janelas, portas e perspectiva).
- **FR-009**: O sistema MUST exibir um indicador de progresso durante a geração da imagem.
- **FR-010**: Após a geração, o sistema MUST apresentar o antes (foto original) e o depois (imagem gerada) em uma visualização comparativa.
- **FR-011**: O sistema MUST permitir que o usuário gere novas versões a partir da mesma foto (trocando estilo e/ou requisitos adicionais) sem reenviar o arquivo.
- **FR-012**: O sistema MUST permitir o download da imagem gerada em formato de imagem comum.
- **FR-013**: Em caso de falha na geração, o sistema MUST exibir mensagem de erro amigável e oferecer nova tentativa, preservando a foto e as seleções do usuário.
- **FR-014**: O sistema MUST recusar requisitos adicionais com conteúdo impróprio, informando o usuário do motivo.

### Key Entities

- **Foto original**: Imagem do ambiente enviada pelo usuário; atributos: arquivo de imagem, formato, tamanho, data de envio.
- **Estilo**: Item do catálogo pré-definido de estilos de design de interiores; atributos: nome, descrição curta, imagem/ícone representativo.
- **Solicitação de geração**: Combinação de foto original, estilo selecionado e requisitos adicionais (opcional) submetida via "Aplicar estilo"; atributos: status (em andamento, concluída, falha), data/hora.
- **Imagem gerada**: Resultado produzido pela IA para uma solicitação; relaciona-se à foto original e à solicitação que a produziu.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Um usuário novo consegue completar o fluxo completo — do envio da foto à visualização do antes/depois — em menos de 3 minutos.
- **SC-002**: 95% das gerações bem-sucedidas apresentam o resultado ao usuário em até 60 segundos após o clique em "Aplicar estilo".
- **SC-003**: Pelo menos 90% dos usuários concluem a primeira geração sem precisar de ajuda ou instruções externas.
- **SC-004**: Em avaliação por amostragem, pelo menos 85% das imagens geradas preservam a estrutura do ambiente original (layout, aberturas e perspectiva) de forma reconhecível.
- **SC-005**: A taxa de sucesso das solicitações de geração é de no mínimo 95%, excluídas entradas inválidas do usuário.
- **SC-006**: Quando requisitos adicionais são informados, o usuário identifica o requisito atendido no resultado em pelo menos 80% dos casos avaliados.

## Assumptions

- A versão inicial não exige cadastro ou autenticação; o uso é anônimo e as imagens não ficam associadas a uma conta.
- Não há histórico persistente entre sessões na v1; a foto e os resultados existem apenas durante a sessão de uso.
- O catálogo inicial contém um conjunto curado de estilos (na ordem de 6 a 10), definido pelo time de produto; novos estilos podem ser adicionados futuramente sem mudança de escopo.
- Quarto, cozinha e escritório são exemplos: qualquer cômodo interno de residência ou escritório é aceito.
- Cada solicitação produz uma única imagem gerada; variações são obtidas gerando novamente.
- O limite de 10 MB por foto e os formatos JPEG/PNG/WebP seguem práticas comuns de aplicações web de imagem.
- A interface da aplicação é em português (idioma do público-alvo descrito).
- O usuário possui os direitos sobre as fotos que envia; a aplicação destina-se a fotos de ambientes, não de pessoas.
