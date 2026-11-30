# Decisões de Design e IHC — Tacho (Cozinha Mineira)

Documento de referência do protótipo navegável desenvolvido para a disciplina de **Interface Humano-Computador (IHC)**. O projeto resolve as dores reais de um restaurante mineiro de médio porte que hoje opera pedidos por telefone e WhatsApp — demora no atendimento, erros em itens e adicionais, taxas/prazos pouco claros e falta de visibilidade da entrega.

---

## 1. Identidade Visual e Voz do Produto

### Nome, conceito e marca
- **Nome:** **Tacho** (`Tacho · Cozinha Mineira`, localizado no bairro Santa Tereza, Belo Horizonte – MG).
- **Por que esse nome:** curto, fácil de pronunciar em voz alta, memorável e diretamente ligado à cultura culinária mineira (tacho de cobre do doce de leite, panela larga do tropeiro), fugindo de fórmulas genéricas de restaurante.
- **Logo ([assets/logo-tacho.svg](assets/logo-tacho.svg)):** desenho linear minimalista de um tacho com alças laterais e dois traços sutis de vapor, em traço consistente de `2px`, acompanhado do *wordmark* em **Fraunces** caixa baixa (`tacho`).
- **Tom de voz:** informal, direto e acolhedor, sem exageros promocionais ("Cozinha aberta · fechamos às 22h30", "Sua sacola ainda está vazia", "Cancelamento sem custo enquanto o pedido estiver em Recebido").

### Paleta de cores (WCAG AA verificado ≥ 4.5:1)
Evitamos fundo branco puro (`#FFFFFF`), degradês chamativos e tons neon. A paleta parte de referências táteis de Minas Gerais: linho cru, papel manteiga, barro queimado/urucum, folha de couve e café torrado.

| Token | Hex | Função | Contraste verificado |
| :--- | :--- | :--- | :--- |
| `--bg` | `#F7F3EC` | Fundo principal (linho) | Base |
| `--surface` | `#FCF9F4` | Cards, inputs e barras | Elevação sutil com borda `1px` |
| `--surface-muted` | `#EFE8DC` | Superfícies auxiliares e tags neutras | Base secundária |
| `--border` | `#E2D8C8` | Divisórias finas e contorno de cards | Separação sem sombras pesadas |
| `--ink` | `#231D18` | Texto principal (café torrado) | **14,8:1** sobre `--bg` (AAA) |
| `--ink-2` | `#594E44` | Descrições e textos secundários | **7,3:1** sobre `--bg` (AAA) |
| `--ink-3` | `#6B5F53` | Metadados, horários e rótulos auxiliares | **5,6:1** sobre `--bg` (AA) |
| `--accent` | `#A63A1F` | Ação primária (barro queimado / urucum) | **6,1:1** com texto `#FCF9F4` (AA+) |
| `--accent-hover` | `#892D16` | Hover/ativo do botão primário e texto de destaque | **7,9:1** com `#FCF9F4` |
| `--accent-soft` | `#F6E3DC` | Fundo suave de selos e destaques | **7,1:1** com `--accent-ink` |
| `--olive` | `#2F5233` | Acento vegetal (aberto agora, vegetariano) | **8,4:1** com `#FCF9F4` |
| `--success` / bg | `#265C3A` / `#E3F0E7` | Confirmação, cupom aplicado, etapa concluída | **7,4:1** (sempre com ícone) |
| `--warn` / bg | `#8A5600` / `#FBF0D9` | Obrigatório pendente, aviso offline | **5,5:1** (sempre com ícone) |
| `--error` / bg | `#B3261E` / `#FCE8E6` | Erro de validação, cancelamento | **5,7:1** (sempre com ícone) |

### Tipografia, espaçamento, bordas e iconografia
- **Títulos e marca:** **Fraunces** (Google Fonts, pesos 500–700) — serifada contemporânea com personalidade de cardápio artesanal.
- **Interface e leitura:** **DM Sans** (Google Fonts, pesos 400–700) — geométrica legível em telas pequenas, com `font-variant-numeric: tabular-nums` aplicado a preços, quantidades, CEP, telefone e horários.
- **Tamanho base:** `16px` (`1rem`), com opção de acessibilidade **Texto ampliado** (`18px` base) na tela de Conta.
- **Escala de espaçamento (base 4/8px):** `4px`, `8px`, `12px`, `16px`, `20px`, `24px`, `32px`.
- **Raios de borda (3 níveis):** `6px` (selos, chips, botões compactos), `12px` (cards, inputs, botões principais, fotos), `18px` (destaque do dia e bottom sheets).
- **Ícones:** família única em traço linear `1.75px` (padrão Lucide, embutidos em SVG inline em `components/icons.js` para funcionar inclusive offline). Nenhum emoji é usado como ícone de interface.
- **Fotografias:** 15 fotos reais de pratos mineiros armazenadas localmente em `assets/images/` com tratamento unificado via CSS (`contrast(1.03) saturate(0.95) sepia(0.05)`).

---

## 2. Estratégia Multiplataforma (Android, iOS e Desktop)

O protótipo foi desenhado como aplicativo *mobile-first* com padrões neutros e familiares tanto no **Android (Material 3)** quanto no **iOS (Human Interface Guidelines)**:

1. **Alvos de toque universais:** botões, controles de quantidade, voltar e abas inferiores possuem no mínimo `44×44px` (atendendo aos `44pt` do iOS e aproximando-se dos `48dp` do Android com espaçamento entre controles).
2. **Navegação na zona do polegar:** barra inferior fixa com 4 destinos principais (*Cardápio*, *Pedidos*, *Sacola*, *Conta*) e ações primárias fixadas no rodapé (*Adicionar*, *Continuar*, *Confirmar pedido*) para facilitar o uso com uma só mão em mobilidade.
3. **Folhas inferiores (*bottom sheets*):** login opcional e central de ajuda abrem de baixo para cima com alça visual, fechamento por toque no fundo, botão explícito "Fechar" (`X`) e tecla `Esc` — padrão consolidado em ambas as plataformas.
4. **Respeito a áreas seguras e inputs móveis:** uso de `viewport-fit=cover`, `inputmode="numeric"` / `inputmode="tel"` / `inputmode="decimal"` para acionar o teclado adequado no Android e iOS, e remoção de controles duplicados do WebKit no campo de busca.
5. **Adaptação para tablet e desktop:** em telas ≥ `640px`, o aplicativo é exibido dentro de um frame centralizado com uma barra discreta externa que permite alternar instantaneamente entre **360×800 (Android)**, **390×844 (iOS)** e **Responsivo**, além de simular estados de *skeleton* e *offline*. Em telas menores que `640px` (smartphones reais), o frame desaparece automaticamente e o app ocupa 100% da tela.

---

## 3. Fluxo Principal de Navegação

```mermaid
flowchart LR
  A["01 Entrada leve<br/>(Visitante / Login opcional)"] --> B["02 Início / Cardápio<br/>(Busca, filtros, categorias)"]
  B --> C["03 Detalhes do prato<br/>(Obrigatórios, adicionais, obs.)"]
  C --> B
  B --> D["04 Sacola<br/>(Editar, desfazer, cupom)"]
  D --> E["05 Endereço<br/>(Salvos ou novo com CEP)"]
  E --> D
  D --> F["06 Pagamento e revisão<br/>(Pix, cartão, entrega/troco)"]
  F --> G["07 Confirmação<br/>(#pedido, previsão, Pix)"]
  G --> H["08 Acompanhamento<br/>(4 etapas + suporte)"]
  B -.-> I["09 Meus pedidos<br/>(Repetir pedido)"]
  B -.-> J["10 Conta e ajuda<br/>(Acessibilidade, offline)"]
```

**Decisão-chave de entrada:** o cliente entra direto como visitante sem criar senha. O nome e o WhatsApp só são solicitados no fechamento do pedido (caso o cliente não tenha entrado com conta), reduzindo abandono de usuários com pouca familiaridade tecnológica ou pressa.

---

## 4. Detalhamento Tela a Tela

### Tela 1 — Entrada leve / Splash (`01-entrada.png`)
- **Objetivo:** apresentar o restaurante, confirmar que a cozinha está aberta e permitir entrada imediata sem barreira de cadastro.
- **Funcionalidades:** logo SVG + bairro, mosaico fotográfico real, horário de funcionamento, 3 diferenciais práticos (sem erro de anotação, taxa transparente, sem cadastro obrigatório), CTA primário *"Ver cardápio como visitante"* e CTA secundário *"Já peço no Tacho · Entrar"* (abre bottom sheet de login por celular ou e-mail).
- **Decisões de design:** altura compactada para que os dois CTAs caibam acima da dobra tanto em `360×800` quanto em `390×844`, evitando rolagem desnecessária na primeira impressão.

### Tela 2 — Início / Cardápio (`02-inicio.png`)
- **Objetivo:** permitir escolher endereço, buscar/filtrar pratos rapidamente e navegar pelo cardápio com clareza de preço, porção e prazo.
- **Funcionalidades:** cabeçalho clicável com endereço ativo + prazo + taxa de entrega; aviso de horário (*"Aberto agora · fechamos às 22h30"*); busca instantânea com botão de limpar; chips de filtro combináveis (*Vegetariano*, *Sem lactose*, *Até R$ 40*, *Para dividir*); selo de fidelidade *Clube do Tacho* (`3/6 selos`); cartão editorial de *Prato do dia*; abas roláveis de categorias fixadas no topo; lista de pratos; barra flutuante da sacola; navegação inferior com contador.
- **Decisões de design:** alternância de ritmo visual entre o cartão de destaque horizontal, a faixa compacta de fidelidade e a lista com divisórias finas de `1px`, evitando grade monótona de cards idênticos. Em `360px`, o texto do endereço aplica truncamento seguro (`text-overflow: ellipsis`) para jamais colidir com o ícone à direita.

### Tela 3 — Detalhes do produto (`03-detalhe-produto.png`)
- **Objetivo:** eliminar erros de anotação de telefone/WhatsApp guiando escolhas obrigatórias, adicionais e observações com cálculo de preço ao vivo.
- **Funcionalidades:** foto em destaque com botão Voltar `44×44px`; selos (*Mais pedido*, *Serve 2 pessoas*) e tags de alergênicos; grupos obrigatórios com *radio buttons* e selo que alterna de *"Obrigatório"* (âmbar) para *"Concluído"* (verde + check); adicionais opcionais com preço explícito; campo de observações com contador (`0/140`); seletor de quantidade e botão fixo `"Adicionar · R$ XX,XX"` atualizado em tempo real.
- **Validações e feedbacks:** tentar adicionar sem marcar uma opção obrigatória destaca o grupo com borda vermelha, ícone + texto de erro inline, rola suavemente até o bloco pendente e exibe toast orientativo. Também suporta modo de edição quando aberto a partir da sacola.

### Tela 4 — Sacola / Carrinho (`04-sacola.png`)
- **Objetivo:** dar transparência total aos itens personalizados, taxa de entrega por distância e valor final, permitindo corrigir enganos sem fricção.
- **Funcionalidades:** resumo do endereço ativo com atalho *"Trocar"*; lista de itens com personalizações e observação; stepper de quantidade e botão *"Editar"*; remoção com **toast de Desfazer** por 6 segundos; sugestão discreta de acompanhamento; campo de cupom (`MINEIRO10` e `PRIMEIRACOMPRA`) com dicas e validação inline; detalhamento de subtotal, taxa pela distância, desconto e total; estado vazio ilustrado com SVG autoral.
- **Decisões de design:** quando a quantidade chega a 1, o ícone `-` vira lixeira (`trash`), deixando claro que o próximo toque remove o item — e mesmo assim a ação é 100% reversível via *Desfazer*.

### Tela 5 — Endereço de entrega (`05-endereco.png`)
- **Objetivo:** tornar taxa de entrega e prazo previsíveis desde o início e reduzir erros do entregador na portaria.
- **Funcionalidades:** cartões de endereços salvos (*Casa – Santa Tereza*, *Trabalho – Savassi*) exibindo distância em km, prazo e taxa; formulário inline *"Cadastrar novo endereço"* com máscara e busca automática de CEP (`31015-020`, `30140-071`, etc.), campos de número, complemento, bairro, referência e chips rápidos de instrução ao entregador (*Deixar na portaria*, *Tocar interfone*, *Ligar ao chegar*).
- **Validações e feedbacks:** validação inline campo a campo com remoção imediata do estado de erro assim que o usuário corrige ou o CEP preenche automaticamente a rua e o bairro.

### Tela 6 — Pagamento e revisão (`06-pagamento.png`)
- **Objetivo:** fechar o pedido em uma única tela transparente, sem surpresas de taxa ou etapas escondidas.
- **Funcionalidades:** bloco *"Quem recebe"* (para visitante, pede apenas nome e celular com máscara, sem criar senha); revisão do endereço com botão *"Alterar"*; 3 formas de pagamento em cartões expansíveis: **Pix** (destacado como mais rápido), **Cartão pelo app** (cartão salvo ou formulário de novo cartão com máscaras e validação) e **Pagar na entrega** (maquininha ou dinheiro com campo *"Troco para quanto?"* e checkbox *"Não preciso de troco"*); revisão completa dos itens e política de cancelamento.
- **Validações e feedbacks:** valida se o valor de troco informado é maior ou igual ao total do pedido; o botão *"Confirmar pedido"* entra em estado de carregamento (*spinner* + desabilitado) para prevenir cliques duplos em conexões lentas.

### Tela 7 — Confirmação do pedido (`07-confirmacao.png`)
- **Objetivo:** tranquilizar o cliente imediatamente após o envio, informando número do pedido, janela horária exata e próximos passos.
- **Funcionalidades:** selo de sucesso com ícone + texto, número do pedido (`#4829`), previsão horária (`13h45 – 13h55`), bloco *Pix copia e cola* com botão funcional de cópia e toast de confirmação, atualização visível dos selos do *Clube do Tacho* e CTAs para acompanhar ou voltar ao cardápio.
- **Decisões de design:** janela horária calculada sobre a hora real do aparelho (em vez de apenas "40 min"), diminuindo ansiedade durante a espera.

### Tela 8 — Acompanhamento (`08-acompanhamento.png`)
- **Objetivo:** dar visibilidade clara de ponta a ponta — eliminando ligações para saber "se o pedido já saiu".
- **Funcionalidades:** cartão de status atual com previsão; linha do tempo de 4 etapas (*Pedido recebido* → *Em preparo no fogão* → *Saiu para entrega* → *Entregue*) com horário registrado em cada passo; cartão do entregador próprio com código de confirmação de 4 dígitos a partir da etapa 3; avanço automático simulado a cada 9 segundos com botões de *"Simular próxima etapa"* e *"Pausar/Retomar"*; resumo completo; folha inferior de ajuda (*Atraso*, *Item incorreto*, *Ligar*) e botão *"Cancelar pedido (sem custo)"* disponível enquanto está em *Recebido*.
- **Decisões de design:** cada etapa combina cor, ícone distinto e texto descritivo humano (não dependendo apenas de cor).

### Tela 9 — Meus pedidos (`09-pedidos.png`)
- **Objetivo:** facilitar recompra rápida para clientes recorrentes.
- **Funcionalidades:** card destacado caso haja pedido em andamento e lista de pedidos anteriores com botão *"Repetir pedido"* em 1 toque (repopula a sacola imediatamente e leva para revisão).

### Tela 10 — Conta, acessibilidade e estados extras (`10-conta-acessibilidade.png`, `11-estado-sem-conexao.png`, `12-estado-busca-vazia.png`, `13-estado-skeleton.png`)
- **Objetivo:** acomodar diferentes necessidades visuais/motoras e manter o aplicativo resiliente em conexões instáveis.
- **Funcionalidades:** login opcional/saída; interruptores reais (*switches* `role="switch"`) para **Texto ampliado** e **Reduzir animações**; informações físicas do restaurante; atalhos de simulação IHC; tela dedicada de **Sem conexão** com preservação da sacola em `localStorage`; **busca sem resultados** com sugestões clicáveis; **skeletons** de carregamento respeitando `prefers-reduced-motion`.

---

## 5. Revisão pelas 10 Heurísticas de Nielsen

| # | Heurística | Como foi aplicada no protótipo | Ajustes realizados após o teste no navegador |
| :---: | :--- | :--- | :--- |
| 1 | **Visibilidade do status do sistema** | Status da cozinha no topo, preço dinâmico em tempo real, spinner no envio do pedido, linha do tempo de 4 etapas com horários, barra persistente quando offline e skeletons de carregamento. | Ajustado o posicionamento da camada de toast (`.is-above-footer` / `.is-above-cart`) porque inicialmente o toast cobria os botões fixos de rodapé durante o feedback. |
| 2 | **Correspondência entre o sistema e o mundo real** | Linguagem natural de cozinha mineira (*sacola*, *ponto do ovo*, *tacho*, *troco para quanto?*, *deixar na portaria*), gramaturas reais (520g), valores em `R$` e prazos por bairro de BH. | Corrigida a mensagem de rastreamento quando a entrega é no mesmo bairro do restaurante (*Santa Tereza*) para evitar repetição ("de Santa Tereza rumo ao bairro Santa Tereza"). |
| 3 | **Controle e liberdade do usuário** | Entrada como visitante sem cadastro, botão Voltar consistente, **Desfazer** por 6s ao remover item da sacola, edição de item já adicionado, cancelamento sem custo em *Recebido* e fechamento de modais via `Esc`/backdrop. | Adicionada pausa/retomada no avanço automático do rastreamento para que o usuário ou avaliador inspecione cada etapa sem pressa. |
| 4 | **Consistência e padrões** | Sistema único de cores, 3 raios, escala 4/8px, 1 família de ícones, barra de navegação em 4 abas fixas, `top-bar` padronizada e rodapé fixo para ações principais. | Removido o botão nativo azul de limpar busca do WebKit (`::-webkit-search-cancel-button`) que aparecia duplicado ao lado do nosso ícone `X`. |
| 5 | **Prevenção de erros** | Máscaras automáticas (CEP, celular, cartão, validade), validação de troco menor que o total, bloqueio de clique duplo no envio, destaque de opções obrigatórias antes de adicionar e confirmação clara no ícone de lixeira quando qty = 1. | No formulário de novo endereço, os erros inline agora são limpos imediatamente ao digitar ou ao autopreencher pelo CEP, evitando falsos alertas persistentes. |
| 6 | **Reconhecimento em vez de memorização** | Endereço, prazo e frete sempre visíveis no cabeçalho e na sacola; opções obrigatórias com selo *Concluído*; cupons válidos exibidos como dica no campo; chips prontos de instrução ao entregador; histórico com *"Repetir pedido"*. | Encurtados placeholders de busca e referência para não serem cortados em `360px` e adicionada dica visual de rolagem horizontal na fileira de filtros. |
| 7 | **Flexibilidade e eficiência de uso** | Visitante entra em 1 toque, filtros combináveis no topo, *Repetir pedido* em 1 toque, cartão salvo opcional, autopreenchimento por CEP e atalhos na barra desktop para trocar viewport. | Compactado o layout da tela inicial (*Splash*) para que ambos os botões fiquem visíveis sem rolagem em `360×800` e `390×844`. |
| 8 | **Estética e design minimalista** | Superfícies quentes com bordas finas no lugar de sombras pesadas, foco na fotografia real dos pratos, informações secundárias agrupadas sem poluição visual e fluxo de checkout em blocos escaneáveis. | Encurtado o selo *"Obrigatório"* (com subtítulo *"Escolha 1 opção"*) e ajustada a barra de rolagem interna para `5px` discreto, evitando quebras feias em `360px`. |
| 9 | **Ajuda no diagnóstico e recuperação de erros** | Mensagens específicas e acionáveis ("Informe um valor igual ou maior que R$ 74,80, ou marque Não preciso de troco", "Cupom não encontrado. Tente MINEIRO10"), scroll automático até opção obrigatória faltante e tela offline com *"Tentar novamente"*. | Revisado o `aria-label` da sacola flutuante (singular/plural) e a leitura dos metadados de endereço por leitores de tela. |
| 10 | **Ajuda e documentação** | Central de ajuda acessível tanto no acompanhamento quanto na aba Conta com tópicos práticos (atraso, item errado, ligação direta sem robô) e política de cancelamento explícita antes de pagar. | Mantida a folha de ajuda em linguagem direta com foco em resolução rápida de problemas reais de entrega. |

---

## 6. Acessibilidade Aplicada

- **Contraste WCAG AA/AAA:** todos os pares texto/fundo testados acima de `5,5:1` (acima do mínimo `4,5:1`).
- **Tipografia legível:** base `16px`, espaçamento de linha `1.45` e modo **Texto ampliado** (`18px`) persistido em `localStorage`.
- **Alvos de toque:** botões, campos, chips e controles de navegação com altura mínima de `44px` (`38–44px` em steppers compactos com área espaçada).
- **Sem dependência exclusiva de cor:** todos os estados (obrigatório, concluído, erro, offline, etapa da entrega) combinam cor + ícone + rótulo textual.
- **Teclado e leitores de tela:** `skip-link`, `:focus-visible` de alto contraste, `<label for>` em todos os inputs, `<fieldset>`/`<legend>` nos grupos de opção, `role="alert"` / `aria-live="polite"` para erros e toasts, e `alt` descritivo em todas as imagens de pratos.
- **Movimento reduzido:** suporte nativo a `@media (prefers-reduced-motion: reduce)` e interruptor manual em *Conta e ajuda*.

---

## 7. Decisões Tomadas Diante de Ambiguidades

1. **Stack sem build (HTML + CSS + JS modular):** o ambiente local não possui Node.js instalado e o enunciado pede facilidade para abrir localmente e publicar no GitHub Pages/Netlify. ES Modules puros garantem zero dependências, código legível e deploy imediato.
2. **Fotos reais hospedadas localmente:** baixamos 15 fotografias reais de pratos brasileiros/mineiros (Wikimedia Commons) para `assets/images/` em vez de depender de URLs externas sujeitas a queda ou bloqueio, mantendo carregamento rápido e consistente.
3. **Consulta de CEP e pagamento simulados localmente:** como não há backend, implementamos tabela local de CEPs reais de Belo Horizonte (com cálculo coerente de distância, frete e prazo) e geração de string Pix copia-e-cola determinística, permitindo testar o fluxo de ponta a ponta mesmo offline.
4. **Barra de protótipo no desktop:** adicionada fora do viewport do celular (e ocultada automaticamente em telas `< 640px` ou com `?bare=1`) para facilitar a avaliação da disciplina nos tamanhos `360×800` e `390×844` e nos estados de resiliência.

---

## 8. Limitações Atuais e Melhorias Futuras

### Limitações do protótipo
- **Sem backend real:** pedidos, consulta de CEP, pagamento Pix/cartão e status do entregador são simulados no navegador com persistência em `localStorage`.
- **Sem autenticação real ou SMS/OTP:** o login opcional salva apenas nome e contato localmente para demonstrar a experiência sem fricção.
- **Mapa em tempo real não integrado:** o acompanhamento usa linha do tempo + dados do entregador e código de entrega em vez de GPS ao vivo.
- **Imagens dependentes de fonte Google Fonts para tipografia:** caso aberto totalmente sem internet, o navegador aplica automaticamente o fallback `Georgia` (títulos) e `system-ui` (UI) sem quebrar o layout.

### Melhorias futuras recomendadas
1. **Integração com PDV da cozinha e gateway Pix real** (webhook de confirmação automática ao pagar).
2. **Geolocalização e mapa de entrega** na etapa *"Saiu para entrega"* com cálculo dinâmico de distância via API de rotas.
3. **Notificações push / WhatsApp opt-in** avisando apenas mudanças críticas de status (preparando e saiu para entrega).
4. **Agendamento de pedido** (ex.: encomendar feijoada de sábado às 10h para entrega às 13h).
5. **Testes de usabilidade com usuários reais** (incluindo clientes 60+ e usuários com leitores de tela TalkBack/VoiceOver) para validar clareza da personalização de pratos e do checkout.
