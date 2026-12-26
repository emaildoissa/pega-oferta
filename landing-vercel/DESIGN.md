---
name: garimpo.mercado
colors:
  fundo: "#f6f4ef"
  superficie: "#ffffff"
  rebaixo: "#edeae2"
  tinta: "#0f1724"
  tinta-2: "#3d4756"
  tinta-3: "#596373"
  linha: "rgba(15, 23, 36, 0.11)"
  linha-forte: "rgba(15, 23, 36, 0.22)"
  acao: "#071e3d"
  acao-texto: "#ffffff"
  marca: "#ffd200"
  marca-texto: "#071e3d"
  ok: "#15803d"
  alerta: "#92400e"
  erro: "#be123c"
  info: "#0c4a9e"
  dark-fundo: "#111317"
  dark-superficie: "#181c22"
  dark-tinta: "#f3f5f8"
---

# Design System: garimpo.mercado

Partes 1–5 descrevem **o que o código tem hoje** (`src/app/globals.css`, `src/components/`). A Parte 6 traz **as regras que valem daqui pra frente**: onde o código diverge, a regra manda e a tela é ajustada quando for mexida. A Parte 7 é a rotina de verificação obrigatória.

## 1. Atmosfera

Encarte editorial de garimpo sobre papel mineral quente (`#f6f4ef`) com listra diagonal quase imperceptível de 1px. Folhas de produto brancas puras destacam fotos reais de e-commerce sem ruído visual, e um único pôster escuro em azul-marinho profundo (`#071e3d`) ancora o "Achado do dia" com CTA amarelo-ouro (`#ffd200`). Feito para comprador brasileiro no celular (com pressa, cético com desconto falso) e no desktop.

Travas: sem vidro (`backdrop-filter: blur`), sem gradiente decorativo no hero ou no texto, sem glow neon, sem animação infinita, sem emoji como ícone, sem card dentro de card, sem `@pegaoferta`.

Temas: claro (padrão) e escuro; respeita `prefers-color-scheme` e alterna com `data-tema="claro" | "escuro"` (sincronizado com `.dark` e `localStorage("gm-theme")`).

## 2. Cores e papéis

Use sempre o token, nunca o hex solto.

| Token | Claro | Escuro | Papel |
|---|---|---|---|
| `--fundo` | `#f6f4ef` | `#111317` | papel editorial atrás de tudo |
| `--superficie` | `#ffffff` | `#181c22` | folhas de oferta, cabeçalho, bilhetes |
| `--rebaixo` | `#edeae2` | `#212630` | faixa de filtros, código de cupom, banner WhatsApp, rodapé |
| `--tinta` / `-2` / `-3` | `#0f1724` / `#3d4756` / `#596373` | `#f3f5f8` / `#c0c8d4` / `#9aa3b2` | texto principal, apoio e rótulo (todos >= 4,5:1) |
| `--linha` / `-forte` | tinta a 11% / 22% | branco a 11% / 24% | divisórias e bordas de 1px |
| `--acao` / `--acao-texto` | `#071e3d` / `#ffffff` | `#ffd200` / `#071e3d` | botão primário de oferta, filtro ativo, página atual |
| `--marca` / `--marca-texto` | `#ffd200` / `#071e3d` | `#ffd200` / `#071e3d` | CTA do Achado do dia, ponto final de título, destaque |
| `--ok` / `--ok-tinta` / `--ok-suave` | `#15803d` / `#146c35` / `#e7f6ec` | `#15803d` / `#4ade80` / `#13291c` | WhatsApp, "Menor preço", economia, copiado |
| `--erro` / `--erro-suave` | `#be123c` / `#fce8ee` | `#be123c` / `#2e141c` | selo de desconto `-XX%` |
| `--alerta` / `--info` / `--foco` | `#92400e` / `#0c4a9e` / `#0c4a9e` | `#fbbf24` / `#8ea6ff` / `#ffd200` | estados e anel de foco |

## 3. Tipografia

- **Syne Variable** (`--font-display`, peso 800, tracking `-0.03em`): títulos de capítulo (moldura), banner WhatsApp e nome da marca.
- **Inter Tight Variable** (`--font-sans`, corpo `15px / 1.5`, `tabular-nums`): leitura, títulos de produto (para legibilidade máxima em nomes longos de e-commerce), preços, cupons e controles.

Apenas 2 famílias servidas localmente via `@fontsource-variable`. Escala 1,25: `12 · 13 · 15 · 16 · 19 · 20 · 25 · 31 · 39px`. Rótulo em maiúsculas `12px`, tracking `+0.06em` a `+0.08em`. Números sempre com `font-variant-numeric: tabular-nums`.

## 4. Componentes

- **Botão:** altura mínima `44px` (`48px` no CTA principal e banner WhatsApp), raio `10px`, transição explícita (`background-color, border-color, color, transform` 120–140ms), `:active scale(0.98)`, foco 2px `--foco`.
- **Campo e select:** altura mínima `44px`, fonte `16px` no celular (evita zoom no iOS) e `15px` no desktop, raio `10px`, borda `--linha-forte`, foco com anel de 3px `--info-suave`.
- **Card de oferta:** borda `1px solid var(--linha)` + sombra mínima `--sombra`, raio `16px`, palco de foto branco `--palco-foto` (`aspect-ratio: 4/3`), hover apenas em `@media (hover: hover)` subindo `1px`. Nunca card dentro de card.
- **Friso de prova:** painel único sobrepondo o Hero em `-24px`, 4 células com divisória vertical (2×2 no celular, 4×1 no desktop). Sem 4 cards soltos com ícone colorido.
- **Bilhete de cupom:** borda `1px`, área do código em `--rebaixo` com borda tracejada e botão `Copiar` >= `44px`.
- **Estado vazio:** ícone neutro em círculo `64px`, mensagem dizendo o que aparece ali e botão único para voltar a todas as ofertas.

## 5. Layout

- Contêiner principal: `1280px` (`max-width`), margem lateral `16px` no celular e `32px` no desktop.
- Espaço: base `8px` (`--e-meio: 4px`, `--e-1: 8px`, `--e-2: 16px`, `--e-3: 24px`, `--e-4: 32px`, `--e-5: 40px`, `--e-6: 48px`, `--e-8: 64px`, `--e-10: 80px`).
- Ritmo: `48–64px` (2×) entre capítulos distintos; costura de `-24px` entre Hero e Friso.
- Arranjos: `7/5` no Hero Pôster, `8/4` no Rodapé, 1→2→3→4 colunas responsivas na vitrine com `min-width: 0` em todos os filhos.
- Movimento: transições curtas (120–200ms), zero animações infinitas, tudo respeitando `prefers-reduced-motion: reduce`.

## 6. Regras daqui pra frente

### 6.1 Moldura igual em toda seção
Sobrelinha com traço curto + título em Syne com ponto final em `--marca-forte` + uma linha de subtítulo + controle ou contador à direita.

### 6.2 Miolo diferente em cada capítulo
Cada seção tem uma estrutura dominante própria com função clara. Nunca repetir dois blocos escuros seguidos nem duas grades iguais sem costura.

### 6.3 Números
Sempre `tabular-nums`, rótulo curto em maiúsculas `12px` em `--tinta-3`, economia sempre calculada em `R$` reais.

### 6.4 Cards e bloco de ação
Borda `1px` + sombra mínima nos cards. Apenas **um** bloco cheio escuro por tela (o Pôster do Achado do Dia); banner do WhatsApp e rodapé vivem no papel `--rebaixo`.

### 6.5 Imagem e ícones
Fotos reais dos produtos com `alt`, `width` e `height` explícitos. Ícones exclusivamente de `lucide-react`. Proibido emoji como ícone na interface.

### 6.6 Pouco texto
Subtítulos em uma linha. Onde cabe número, cupom ou botão, não entra parágrafo.

### 6.7 Acessibilidade e responsivo
Contraste AA (`>= 4,5:1` texto, `>= 3:1` grande) nos dois temas; leitura `>= 15px` (rótulos `>= 12px`); zero rolagem horizontal em `360px`, `390px` e `1440px`; alvos de toque `>= 44×44px` no celular; `prefers-reduced-motion`.

### 6.8 Estrutura dominante de cada capítulo

| Capítulo | Estrutura dominante | Por quê |
|---|---|---|
| Achado do dia (`#destaque`) | Pôster de decisão 7/5 (único bloco cheio escuro) | Decide em 5 segundos: maior retorno e CTA principal acima da dobra em 360×640 |
| Números ao vivo | Friso único com divisórias (costura `-24px`) | Prova real sem virar 4 cards de KPI soltos |
| Cupons (`#cupons`) | Trilho horizontal de bilhetes (grade no desktop) | Entrega código copiável em 1 toque sem alongar a rolagem no celular |
| Ofertas (`#ofertas`) | Barra plana de filtros + vitrine de folhas brancas + banner editorial WhatsApp | Permite filtrar rápido e compara preço/economia com zero ruído ao redor da foto |
| Rodapé (`#transparencia`) | Capítulo final 8/4 em papel `--rebaixo` | Fecha com convite ao grupo e transparência de afiliado sem competir com o Hero |

## 7. Rotina de verificação visual

Obrigatória em toda tarefa que mexe em tela. Só commitar depois de passar.

1. Varredura estática sem ERRO (`varredura.mjs .`).
2. Validar `npm run typecheck` e `npm run build`.
3. Subir a aplicação contra a API pública e abrir no navegador em `360px`, `390px` e `1440px`, nos temas claro e escuro.
4. Rodar `medir-no-navegador.js` no console confirmando zero rolagem horizontal, contraste AA, alvos de toque `>= 44px`, imagens com dimensão e zero animações infinitas.
5. Conferir visualmente os prints contra a Parte 6 e corrigir até zerar falhas. Prints não vão para o repositório.
