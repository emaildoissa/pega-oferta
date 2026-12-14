# Apollo — Especificação para clonar o site (briefing para IA implementadora)

> Objetivo: reproduzir, em um site próprio, a **essência visual e de experiência** do site
> `https://apollo-ecomerce-template.onrender.com/` (marca fictícia "Apollo", skincare clínico).
> Este documento descreve tokens de design, estrutura de páginas, copy, assets, interações e
> critérios de aceite. A IA deve conseguir reconstruir a landing page (e as páginas internas)
> a partir daqui, **sem depender de copiar os arquivos originais**.

---

## 1. Resumo da essência (o que precisa ser preservado)

- **Estética**: editorial de luxo clínico/minimalista. Muito espaço em branco, tipografia
  display geométrica, cantos **retos** (radius 0), paleta fria cinza-azulada, fotografia macro
  de pele com textura real e gotas de sérum. Nada de cores saturadas, sombras fortes ou gradientes
  chamativos (exceto um leve overlay escuro sobre vídeo).
- **Sensação**: calmo, caro, científico. Movimento lento e suave (smooth scroll + fade-up).
- **Idioma**: inglês (com palavras "escandinavas" inventadas como subtítulo). Manter o inglês
  no clone para manter a atmosfera.
- **Estrutura**: one-page na home (Hero → Produtos → Banner → Spotlight → Early Access → Footer),
  com páginas internas de catálogo, produto, sobre, diagnostics, stockists, busca e carrinho.
- **Marca**: wordmark "Apollo" só em texto (fonte display), logomarca = letra grande "A".

---

## 2. Stack recomendada

A implementação original é **Astro + React islands + Tailwind CSS v4 + Lenis (smooth scroll) +
animações de reveal (GSAP/Framer Motion)**. Qualquer stack equivalente serve, mas para fidelidade:

- **Framework**: Astro (recomendado) ou Next.js (App Router). Componentes interativos como
  ilhas/client components.
- **Estilo**: Tailwind CSS v4 (ou CSS puro com os tokens abaixo). Escala de espaçamento 0.25rem.
- **Scroll suave**: Lenis (`lenis`) aplicado ao `<html>`/`body`.
- **Animações**: GSAP ScrollTrigger ou Framer Motion para `fade-up` ao entrar na viewport,
  parallax leve do hero, e zoom de imagem no hover.
- **Fontes**: Syne (Google Fonts, display) + Inter Tight (variável, self-host da body).
- **Ícones**: SVGs inline (redes sociais, badges).
- **Tema**: alternância claro/escuro via classe `.dark` no `<html>`.

Estrutura de arquivos sugerida:

```
src/
  layouts/Layout.astro          # <html>, header, footer, Lenis, tema
  components/
    Header.astro / Header.tsx
    Footer.astro
    Hero.tsx
    ProductGrid.tsx
    Banner.tsx
    Spotlight.tsx
    EarlyAccess.tsx
    ThemeToggle.tsx
  pages/
    index.astro
    products/index.astro
    products/[slug].astro
    about.astro  diagnostics.astro  near-you.astro  search.astro  cart.astro
  styles/global.css            # tokens CSS + @font-face + base
public/
  images/  video/  icon/  fonts/  logo.png
```

---

## 3. Design tokens (copiar exatamente)

Paleta (light padrão / dark):

```css
:root {
  --font-sans: "Inter Tight", "Helvetica Neue", system-ui, -apple-system, sans-serif;
  --font-display: "Syne", "Inter Tight", system-ui, sans-serif;

  /* LIGHT (padrão) */
  --color-bg:        #e9ecec;  /* fundo geral (cinza-azulado claro) */
  --color-bg-soft:   #f3f5f5;  /* fundo de placeholder de imagem */
  --color-ink:       #1a1a1a;  /* texto principal */
  --color-ink-soft:  #4a4a4a;  /* texto secundário */
  --color-line:      #d8dcdc;  /* bordas/divisórias */

  /* DARK (classe .dark) */
  --color-bg-dark:      #0c0d0d;
  --color-bg-soft-dark: #161818;
  --color-ink-dark:     #f1f3f3;
  --color-ink-soft-dark:#a8acac;
  --color-line-dark:    #232626;
}

/* Aliases dinâmicos trocados por tema */
:root { --bg: var(--color-bg); --bg-soft: var(--color-bg-soft);
        --ink: var(--color-ink); --ink-soft: var(--color-ink-soft); --line: var(--color-line); }
.dark  { --bg: var(--color-bg-dark); --bg-soft: var(--color-bg-soft-dark);
         --ink: var(--color-ink-dark); --ink-soft: var(--color-ink-soft-dark); --line: var(--color-line-dark); }

body { background: var(--bg); color: var(--ink); font-family: var(--font-sans);
       font-size: 16px; line-height: 1.5; }
```

- **Radius**: 0 em tudo (`--radius-*: 0px`), **exceto** o input/botão pill do Early Access
  (`rounded-full`). Visual de cantos retos é essencial.
- **Traço/elevação**: sem sombras; separação por bordas `1px` em `var(--line)` ou `var(--ink)/20`.
- **Letter-spacing**: display headings `tracking-tight` (-0.025em a -0.03em).
- **Fontes**:
  - Display: **Syne** 400–800 via Google Fonts; títulos usam peso leve (`font-light`).
  - Body: **Inter Tight** variável (100–900), self-host (`/fonts/InterTight[wght].ttf`).
- **Meta `theme-color`**: `#e9ecec`.

### Tipografia (escala observada)

| Uso | Tamanho / detalhe |
|---|---|
| Wordmark header | 28–34px, `font-light`, display, `tracking-tight` |
| Eyebrow (label) | 11px, `uppercase`, `tracking-[0.16em]`, cor `ink-soft` |
| Nav links | 12px, `uppercase`, `tracking-[0.14em]` |
| Título Spotlight/Banner | 26px → 34px, display, `font-light`, `tracking-tight` |
| Título Early Access | 36px → 44px, display, `font-light`, `leading-none` |
| Nome de produto (card) | 15px, `tracking-tight` |
| Subtítulo de produto | 12px, `ink-soft`, `leading-relaxed`, max `36ch` |
| Corpo | 13px, `leading-relaxed`, `ink-soft` |

---

## 4. Layout global

### 4.1 Header (fixo, sobreposto ao hero)

- `<header class="fixed top-0 left-0 right-0 z-50 transition-all duration-500">`.
- Grid de 3 colunas (`grid-cols-3 items-center`, `px-6 md:px-10`, altura `h-16 md:h-20`).
  - **Esquerda (desktop)**: `Products`, `Diagnostics`, `About` (12px uppercase, espaçamento 0.14em,
    hover `opacity-60`).
  - **Centro**: link wordmark `Apollo` (display, 28–34px, light).
  - **Direita (desktop)**: `Near You`, `Search`, `Cart (0)`, botão de tema (círculo 28px).
  - **Mobile**: hambúrguer (esq.), `Apollo` (centro), botão de tema (dir.).
- **Estado no topo**: fundo transparente, texto branco sobre o vídeo do hero.
- **Estado ao rolar** (após ~poucos px): recebe `backdrop-blur-md bg-[color:var(--bg)]/70`
  (fundo 70% + blur) e o texto passa a `--ink`. Transição 500ms.
- **Menu mobile**: overlay full-screen abaixo do header (`top-16`), fundo `var(--bg)`,
  lista vertical 22px. Ao abrir, cada link entra com `opacity-0 translate-y-4` →
  visível, com `transition-delay` escalonado.

### 4.2 Footer

- Container `px-6 md:px-10 pt-12 md:pt-16 pb-8 mt-12 md:mt-20`; topo com borda `--line`.
- Grid 12 colunas:
  - **Col 5**: logomarca `logo.png` (letra "A" grande), largura 180px → 260px.
  - **Col 7**: 3 (ou 4) colunas de links:
    - **Product**: All Products, Serums, Rituals, Protocols
    - **Care**: Diagnostics, Find a Clinic, Search
    - **Studio**: About, Press, Contact
    - **Policies**: Privacy Policy, Terms, Cookie Preferences
    - Cabeçalhos `h4` 12px semibold; links 13px, hover `ink-soft`.
- Barra inferior: `Copyright © 2026 Apollo, Inc.` (12px, `ink-soft`) + ícones sociais inline
  (LinkedIn, X, Instagram) 18px, hover `opacity-60`.
- **Mobile**: colunas empilham; redes sociais centralizadas.

### 4.3 Comportamentos globais

- **Smooth scroll** (Lenis) em toda a página.
- **Transição entre páginas**: fade suave (Astro View Transitions ou equivalente) com wrapper
  de opacity na entrada.
- **Tema**: botão alterna `.dark` no `<html>`; persistir em `localStorage`; respeitar
  `prefers-color-scheme` no primeiro acesso (opcional). Ícone: círculo pequeno com borda.
- **Reveals**: blocos entram com `fade-up` (opacity 0→1, translateY 16px→0) quando entram na
  viewport, duração ~0.6–0.9s, easing `cubic-bezier(0.22, 1, 0.36, 1)`.
- **Imagens**: `loading="lazy"`, `draggable="false"`, `select-none`, `object-cover`.
- **Vídeos**: `autoplay muted loop playsinline preload="metadata"`, sem controles.

---

## 5. Home — seções em ordem (com copy exata)

### 5.1 Hero (full-viewport)

- `<section>` com `position: relative`, largura total, `height: 83svh` no mobile e `100svh` no
  desktop, `min-height: 520px`; margem negativa no topo (`-mt-16 md:-mt-20`) para ir sob o header.
- **Mídia**: vídeo de fundo em loop (`/video/bg.mp4`) — close macro de pele/rosto com gotas de
  sérum brilhantes; `object-cover object-center`, cobre 100%.
- **Barra inferior** sobreposta (`absolute bottom-0`, `px-6 md:px-10 py-5`, flex entre):
  - Esquerda: `S/26 — Predator Series`
  - Direita: `↓ Scroll`
  - Estilo: 11px, `uppercase`, `tracking-[0.16em]`, `text-white/80`.
- Header transparente por cima. Leve parallax/scale do vídeo no scroll (opcional).

### 5.2 Featured (grade de produtos)

- `<section class="px-6 md:px-10 pt-10 md:pt-14 pb-20 md:pb-24">`
- Eyebrow: **`Featured`** (11px uppercase, `tracking-[0.16em]`, `ink-soft`, `mb-8`).
- Grid: 1 coluna (mobile) → 3 colunas (`md:grid-cols-3`) com `gap-8 md:gap-10`.
- Cada card (`article.group`):
  - Imagem quadrada (`aspect-ratio: 1/1`, fundo `bg-soft`, `overflow-hidden`), `object-cover`.
    No hover do card, imagem dá zoom lento (`duration-[900ms]`, easing
    `cubic-bezier(0.22,1,0.36,1)`).
  - Nome centralizado (15px, `tracking-tight`) linkando para a página do produto.
  - Subtítulo 12px `ink-soft`, `leading-relaxed`, `max-w-[36ch]`, centralizado.
  - Botão **`+ Add to cart`**: altura `h-12`, borda `ink/20`, 13px; hover inverte
    (`bg ink`, texto `bg`), transição 300ms.
- **Produtos**:
  1. **`Appolo — Serum`** — subtítulo `Vagisk. Diamani. Pohön. Stenor. Sadis. An. Prosk.` — `/products/apollo-serum`
  2. **`Apex Ritual`** — mesmo subtítulo — `/products/apex-ritual`
  3. **`Neural Glow`** — mesmo subtítulo — `/products/neural-glow`
- Reveal: cards entram com fade-up escalonado.

### 5.3 Banner (imagem full-width clicável)

- `<section class="px-6 md:px-10 py-10 md:py-16">`
- Link bloco: `aspect-[16/7] md:aspect-[16/6]`, `overflow-hidden`, imagem `object-cover`.
- Label no canto superior esquerdo: **`Face Care`** (11px uppercase, `tracking-[0.18em]`,
  `text-white/95`, `top-5 left-5 md:top-7 md:left-7`).
- No hover do link: imagem `scale-[1.03]` com `duration-[1200ms]`, easing suave.
- Imagem: `/images/img-7.png` (close de rosto com gota de sérum — "Apollo Face Care —
  clinical close-up"). Destino: `/products`.

### 5.4 Spotlight (texto + imagem)

- `<section class="px-6 md:px-10 pt-8 md:pt-12 pb-20 md:pb-28">`
- Grid 12 colunas (`gap-10 md:gap-16`, `items-center`):
  - **Texto**: `md:col-span-5` à esquerda no desktop (mobile: vem depois da imagem).
    - Título: **`Appolo — Serum`** (26px → 34px, display, light, `leading-tight`).
    - Corpo: 7 linhas, 13px, `ink-soft`, `leading-relaxed`, `space-y-1.5`:
      1. `Josåde. Debel. Karade. Tör. Ining. Dibenera.`
      2. `Lase. Der. Propår. Relon. Tibevis. Doss.`
      3. `Sytösm. Spegisk. Pålogi. Arar. Teraledes. Gåligen.`
      4. `Delig. Demiosmos. Teledösamma. Dira. Palor. Töligen.`
      5. `Lobask. Nikrora. Lädade. Fäv. Berina. Megapåre.`
      6. `Prefanat. Igide. Tev. Van. Nes. Vår.`
      7. `Otist. Ysk. Gisamma. Net. Gåra. Sons.`
    - Botão (link) **`Learn More`**: `inline-flex h-12 px-10`, borda `ink/20`, 13px; hover inverte.
      Destino `/products/apollo-serum`.
  - **Imagem**: `md:col-span-7` à direita no desktop (mobile: primeiro, `order-1`).
    `aspect-ratio: 16/11`, fundo `bg-soft`. Imagem `/images/img-4.png` (flat-lay de 4 produtos
    sobre mármore).

### 5.5 Early Access (vídeo + captura de email)

- `<section class="px-6 md:px-10 py-10 md:py-16">`
- Container `aspect-[3/4] sm:aspect-[16/9] md:aspect-[16/7]`, `overflow-hidden`.
- **Vídeo** de fundo (`/video/bg.mp4`) cobrindo tudo.
- **Overlay**: `linear-gradient(to right, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0.25) 35%, transparent 60%)`
  (escurece a esquerda para legibilidade; não captura clique).
- **Conteúdo** alinhado embaixo à esquerda (desktop `items-end`; mobile centralizado vertical),
  `max-w-[440px]`, texto branco, padding `px-6 md:px-12 py-10 md:py-14`:
  - Título **`Apollo.`** (36px → 44px, display, light, `leading-none`).
  - Eyebrow **`Sign up for early access`** (11px uppercase `tracking-[0.18em]` `text-white/85`).
  - Corpo: `Receive a 15% welcome credit and first access to limited releases.`
    (13–14px, `text-white/75`, `max-w-[36ch]`).
  - Formulário: input email pill (`h-12 rounded-full bg-white/10 border border-white/30
    backdrop-blur-md px-5`, placeholder `Email`, `text-white/55`) + botão
    **`Join`** (`h-12 px-7 rounded-full bg-white text-black text-[12px] uppercase tracking-[0.14em]`).
  - Sucesso (após submit): **`Thanks. Check your inbox.`**
- Validação: email obrigatório; botão pode ficar `disabled:opacity-50` durante envio.

### 5.6 Footer

Idêntico ao item 4.2.

---

## 6. Páginas internas (para o clone completo)

Todas compartilham header + footer + Lenis + tema. Títulos de aba no padrão `Página | Apollo`.

### 6.1 `/products` — Catálogo

- Eyebrow `Catalog`; H1 **`All Products`**.
- Texto: `A complete index of barrier protocols, recovery rituals, and neural-grade actives.`
- Grid de produtos com preço:
  - **Appolo — Serum** — `$84`
  - **Apex Ritual** — `Restorative overnight treatment.` — `$120`
  - **Neural Glow** — `Luminescence reload.` — `$96`
  - **Neural Glow Noir** — `Midnight luminescence concentrate.` — `$112` — badge **`Sold out — notify me`** (sem compra).

### 6.2 `/products/apollo-serum` — Detalhe do produto

- Breadcrumb/eyebrow `Apollo`; H1 **`Appolo — Serum`**; subtítulo `Vagisk. Diamani. ...`; preço `$84`; volume `30ml`.
- Descrição: `A neural-recovery serum engineered to restore barrier integrity overnight.
  Stabilises lipid signalling within the stratum corneum.`
- **Key Ingredients**: `Niacinamide 4%`, `Tranexamic Acid`, `Bakuchiol`, `Hyaluronic Complex`.
- CTA `+ Add to cart`; link secundário `Begin diagnostic`.
- Badges de confiança (com ícones SVG): `Free shipping over $120`, `30-day returns`, `Cruelty-free`
  (ícones `/icon/shipping-truck.svg`, `/icon/return-package.svg`, `/icon/skin.svg`).
- Seção **`You may also like`**: Apex Ritual, Neural Glow, Neural Glow Noir.

### 6.3 `/about` — Sobre

- Eyebrow `Studio`; H1 **`A study in clinical recovery.`**
- Parágrafos:
  - `Apollo is a research-led skincare house engineered around overnight repair, neural
    luminescence, and barrier resilience. We do not believe in glow as decoration. We believe
    in glow as evidence.`
  - `Every Apollo formula is calibrated against a specific dermal endpoint — barrier integrity,
    sebaceous balance, photo-stability — measured in clinical settings, not influencer feeds.`
  - `Our laboratory is in Stockholm. Our subjects come from everywhere.`
- Estatísticas: **06** Active formulas · **12** Clinical trials · **2,148** Subjects studied.
- Imagem `/images/img-6.png`.

### 6.4 `/diagnostics` — Diagnóstico

- Eyebrow `Diagnostics`; H1 **`A clinical reading of your barrier.`**
- Sub: `Six minutes. Calibrated questions. A protocol built around your dermal profile.`
- 3 passos numerados:
  1. **Profile** — `Lifestyle, exposure, sleep, and inflammation markers.`
  2. **Barrier** — `Hydration, transepidermal water loss, sensitivity thresholds.`
  3. **Protocol** — `A precision routine drawn from the Apollo formulary.`
- CTA: `Begin diagnostic.` — `Six minutes. Free. Clinically modeled.` — botão `Start`.

### 6.5 `/near-you` — Stockists

- Eyebrow `Stockists`; H1 **`Find Apollo near you.`**
- Sub: `Clinics, concept stores, and partner labs across 14 cities.`
- Filtros (pills): `All`, `Stockholm`, `Copenhagen`, `Berlin`, `Paris`, `London`, `New York`.
- Cards de loja (nome, endereço, horário, tag `Flagship`/`Clinic`/`Stockist`):
  - Stockholm — `Apollo Lab — Östermalm`, `Strandvägen 7B, 114 56 Stockholm`, `Mon–Sat · 10:00–19:00` — Flagship
  - Copenhagen — `Noir Clinic — Indre By`, `Pilestræde 32, 1112 København`, `Tue–Sat · 11:00–18:00` — Clinic
  - Berlin — `Apollo @ Voo Store`, `Oranienstraße 24, 10999 Berlin`, `Mon–Sat · 11:00–20:00` — Stockist
  - Paris — `Apollo Salon — Le Marais`, `12 Rue Charlot, 75003 Paris`, `Tue–Sun · 11:00–19:00` — Clinic
  - London — `Apollo @ Dover Street Market`, `18–22 Haymarket, London SW1Y 4DG`, `Mon–Sat · 11:00–19:00` — Stockist
  - New York — `Apollo Lab — Tribeca`, `374 Broadway, New York, NY 10013`, `Mon–Sun · 10:00–20:00` — Flagship

### 6.6 `/search`

- H1 **`What are you looking for?`** (campo de busca grande).
- Sugestões (chips): `Niacinamide`, `Apex Ritual`, `Barrier Protocol`, `Stockholm clinic`,
  `Overnight recovery`, `Bakuchiol`, `Neural Glow`, `Diagnostic`.

### 6.7 `/cart`

- H1 **`Your selection.`**; linha `Free worldwide shipping over $120. 30-day returns.`
- Estado vazio: **`Your cart is quiet.`** — `Begin with a diagnostic, or browse the formulary.`
  + botões `Browse Products` / `Begin Diagnostic`.
- Resumo: `Subtotal —`, `Shipping Free`, `Tax Calculated at checkout`, `Total —`, botão `Checkout`.
- **Carrinho é client-side** (contador no header `Cart (n)` persistido em `localStorage`).

---

## 7. Inventário de assets

Substituir por imagens/vídeos próprios de qualidade equivalente (não copiar os originais).
Manter proporções e "mood" (macro de pele, produtos prateados sobre mármore/toalha).

| Asset | Uso | Observação |
|---|---|---|
| `/video/bg.mp4` | Hero + Early Access | Close macro de pele com gotas de sérum; loop, sem áudio |
| `/images/img-1.png` | Card "Apollo Serum" | Tubo prateado sobre mármore claro (render ~1408×768, exibido 1:1) |
| `/images/img-2.png` | Card "Apex Ritual" | Pote prateado sobre toalha bege |
| `/images/img-3.png` | Card "Neural Glow" | Conta-gotas prateado, fundo branco |
| `/images/img-4.png` | Spotlight | Flat-lay de 4 produtos sobre mármore (16:11) |
| `/images/img-6.png` | About | Retrato/editorial clínico |
| `/images/img-7.png` | Banner "Face Care" | Rosto macro com gota de sérum (16:7/16:6) |
| `/images/img-8.png` | Produto / catálogo | Imagem secundária de produto |
| `/logo.png` | Footer | Letra "A" preta grande (~396×400) |
| `/icon/*.svg` | Badges do produto | shipping-truck, return-package, skin |
| `/fonts/InterTight[wght].ttf` | Body | Inter Tight variável |

> Direção de arte: luz natural difusa, tons neutros frios, produtos metálicos prateados,
> pele real (poros/textura visíveis), gotas translúcidas. Evitar stock photos "plásticas".

---

## 8. Interações e microanimações (checklist)

- [ ] Smooth scroll (Lenis) ativo e sem conflito com âncoras.
- [ ] Header transparente no topo → `backdrop-blur + bg/70` ao rolar (500ms).
- [ ] Menu mobile: overlay full-screen com links em stagger (opacity + translateY).
- [ ] Reveal `fade-up` (opacity 0→1, translateY 16→0) em cards, banner, spotlight, early access.
- [ ] Hover de card: zoom da imagem 900ms + inversão do botão "Add to cart".
- [ ] Hover do banner: `scale-1.03` da imagem (1200ms).
- [ ] Hover de links: `opacity-60` (300ms).
- [ ] Toggle de tema: alterna `.dark`, persiste, transição de cores.
- [ ] Form de email: validação + estado de sucesso "Thanks. Check your inbox."
- [ ] Add to cart: incrementa contador e persiste; atualiza página do carrinho.
- [ ] Respeitar `prefers-reduced-motion` (desligar parallax/zoom se ativo).

---

## 9. Responsividade

- **Mobile-first**. Breakpoints Tailwind: `sm`, `md` (~768px), padrão.
- Padding lateral: `px-6` (mobile) → `md:px-10`.
- Header: `h-16` → `md:h-20`; nav desktop escondida (`hidden md:flex`); hambúrguer só no mobile.
- Grades: 1 coluna → `md:grid-cols-3` (produtos) / `md:grid-cols-12` (spotlight).
- Hero: `83svh` mobile → `100svh` desktop.
- Banner/Spotlight/Early Access: proporções mudam por breakpoint (`aspect-[3/4]` → `16/9` → `16/7`).
- Footer: 1 coluna → 12 colunas; redes centralizadas no mobile.
- Fonte do wordmark e títulos reduz em mobile conforme escala da seção 3.

---

## 10. Acessibilidade

- `alt` descritivo em todas as imagens; `aria-label` nos botões de ícone (menu, tema, sociais).
- Vídeos decorativos `muted`, `playsinline`, sem controles, `aria-hidden` quando puramente decorativos.
- Contraste: texto `--ink` sobre `--bg`; texto branco sobre overlay escuro do vídeo.
- Foco visível em links/botões/inputs.
- `prefers-reduced-motion` respeitado.

---

## 11. Proxy (se o site próprio for HTML estático)

Se não usar Astro/React, uma única `index.html` + `styles.css` + `app.js` reproduz a home:

1. Carregue fontes (Syne via Google Fonts + Inter Tight via `@font-face`).
2. Defina os tokens da seção 3 em `:root` e `.dark`.
3. Monte header fixo, `main` com as 5 seções (seção 5) e footer (4.2).
4. Use Tailwind via CDN **ou** reescreva as classes utilitárias em CSS (recomendado para produção).
5. `app.js`: Lenis, IntersectionObserver para `fade-up`, toggle de tema + localStorage,
   menu mobile, contador de carrinho, submit do email.

---

## 12. Prompt pronto para a IA implementadora

> "Construa um site de skincare chamado **Apollo** seguindo esta spec. Stack: Astro + React
> islands + Tailwind v4 + Lenis. Use as fontes Syne (display) e Inter Tight (body). Paleta:
> fundo `#e9ecec`, tinta `#1a1a1a`, soft `#f3f5f5`, linha `#d8dcdc`; dark: `#0c0d0d`/`#f1f3f3`
> com `.dark` no html. Cantos retos (radius 0), header fixo transparente que vira
> `backdrop-blur + bg/70` ao rolar. Home: (1) Hero full-screen com vídeo macro de pele e
> legenda `S/26 — Predator Series` / `↓ Scroll`; (2) grade 'Featured' com 3 produtos
> (Appolo — Serum, Apex Ritual, Neural Glow) e botão '+ Add to cart'; (3) banner full-width
> 'Face Care' com zoom no hover; (4) spotlight 'Appolo — Serum' texto+imagem com botão
> 'Learn More'; (5) bloco 'Apollo.' de early access sobre vídeo com input email pill e botão
> 'Join'. Footer com colunas Product/Care/Studio/Policies e logo 'A' grande. Reveals fade-up,
> smooth scroll, toggle claro/escuro persistido, responsivo mobile-first. Páginas internas:
> /products, /products/[slug], /about, /diagnostics, /near-you, /search, /cart conforme seção 6.
> Substitua os assets de mídia por imagens/vídeos próprios com o mesmo mood (produtos prateados,
> pele macro, mármore, luz suave)."

---

## 13. Critérios de aceite

- A home deve "ler" como editorial de luxo clínico: paleta fria, muito respiro, cantos retos,
  tipografia display leve.
- Header transparente no topo e com blur/fundo ao rolar; menu mobile funcional.
- 5 seções da home na ordem e com a copy exata da seção 5.
- Hover/zoom e reveal suaves, sem exageros; toggle de tema funcionando e persistindo.
- Layout fiel em mobile (≤ 390px), tablet e desktop (≥ 1280px).
- Páginas internas navegáveis a partir de header/footer/cards.
- Sem dependência de assets do site original (usar mídia própria equivalente).
