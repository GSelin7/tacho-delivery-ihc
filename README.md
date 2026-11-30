# Tacho · Cozinha Mineira — Protótipo de Delivery (IHC)

Protótipo navegável de alta fidelidade para um aplicativo de delivery de comida mineira contemporânea (**Tacho**, Santa Tereza – Belo Horizonte), desenvolvido em **HTML, CSS e JavaScript puro** (sem dependências ou etapa de build) para a disciplina de **Interface Humano-Computador**.

> Toda a documentação de identidade visual, decisões tela a tela, acessibilidade e revisão pelas 10 heurísticas de Nielsen está em [DECISOES.md](DECISOES.md).

---

## Como rodar localmente

Como o projeto usa ES Modules (`<script type="module">`), basta servir a pasta com qualquer servidor estático local:

### Opção 1 — Python (já instalado na maioria dos sistemas)
```bash
python -m http.server 8080
```
Depois abra no navegador: **http://localhost:8080**

### Opção 2 — VS Code (Live Server)
Abra a pasta no VS Code, clique com o botão direito em `index.html` e escolha **Open with Live Server**.

### Opção 3 — Publicar no GitHub Pages ou Netlify
- **GitHub Pages:** suba todos os arquivos para um repositório e ative *Settings → Pages → Deploy from branch (`main` / root)*.
- **Netlify:** arraste a pasta do projeto para o [Netlify Drop](https://app.netlify.com/drop) — funciona imediatamente sem configuração de build.

---

## Como testar os recursos do protótipo

No desktop, a barra superior externa permite alternar entre **360×800 (Android)**, **390×844 (iOS)** e **Responsivo**, além de simular **Skeletons**, modo **Offline** e **Reiniciar** o estado salvo.

- **Cupons de teste na sacola:**
  - `MINEIRO10` — R$ 10,00 de desconto em pedidos a partir de R$ 50,00
  - `PRIMEIRACOMPRA` — Entrega grátis acima de R$ 30,00
- **CEPs de BH com autopreenchimento no novo endereço:**
  - `31015-020` (Santa Tereza · 1,1 km · R$ 5,90)
  - `31030-080` (Floresta · 2,1 km · R$ 7,90)
  - `30140-071` (Funcionários · 3,6 km · R$ 9,90)
  - `30180-090` (Lourdes · 4,8 km · R$ 12,90)
- **Desfazer remoção:** remova qualquer item da sacola e clique em **Desfazer** no toast.
- **Acompanhamento:** avança automaticamente a cada 9 segundos, com controles manuais de *Simular próxima etapa* e *Pausar automático*.
- **Acessibilidade:** na aba **Conta**, teste os interruptores de **Texto ampliado** e **Reduzir animações**.

---

## Estrutura de pastas

```text
.
├── index.html               # Entrada da aplicação e frame responsivo desktop
├── DECISOES.md              # Documentação de identidade, telas, IHC e Nielsen
├── README.md                # Instruções de execução e publicação
├── assets/
│   ├── logo-tacho.svg       # Logotipo autoral em SVG
│   └── images/              # 15 fotografias reais dos pratos e bebidas
├── data/
│   └── menu.js              # Cardápio, opções obrigatórias, adicionais, CEPs e cupons
├── styles/
│   ├── tokens.css           # Paleta WCAG AA, tipografia, escala 4/8px e 3 raios
│   ├── components.css       # Botões, campos, chips, badges, alertas, toasts, sheets
│   └── screens.css          # Layouts das telas e shell multiplataforma
├── components/
│   ├── icons.js             # Ícones lineares (Lucide, traço 1.75px) + ilustrações SVG
│   ├── ui.js                # Helpers de componentes, formatação BRL e máscaras
│   ├── state.js             # Estado reativo, cálculos e persistência em localStorage
│   ├── screens.js           # Renderização das 10 telas e estados extras
│   └── app.js               # Roteamento, validações inline e simulação de entrega
└── prints/
    ├── 360x800/             # Capturas 2× no tamanho Android (360×800)
    ├── 390x844/             # Capturas 2× no tamanho iOS (390×844)
    └── desktop-frame.png    # Visualização do protótipo no frame desktop
```
