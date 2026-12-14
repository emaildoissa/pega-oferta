import { ApolloHeader, EarlyAccessForm } from "@/components/apollo-shell";
import {
  VitrineCatalogo,
  type CategoriaPublica,
  type OfertaPublica,
} from "@/components/vitrine-catalogo";

export const revalidate = 60;

interface FeedPublico {
  marca: {
    nome: string;
    subtitulo: string;
    arroba: string;
  };
  ofertas: OfertaPublica[];
  categorias: CategoriaPublica[];
  lojas: Array<{ id: string; nome: string; total: number }>;
}

async function carregarFeed(): Promise<FeedPublico> {
  const url = process.env.PEGA_API_URL?.trim();
  const fallback: FeedPublico = {
    marca: {
      nome: "garimpo.mercado",
      subtitulo:
        "Curadoria automatizada de quedas de preço reais e cupons verificados direto das lojas oficiais.",
      arroba: "@garimpo.mercado",
    },
    ofertas: [],
    categorias: [],
    lojas: [],
  };

  if (!url) return fallback;

  try {
    const res = await fetch(url, { next: { revalidate: 60 } });
    if (!res.ok) return fallback;
    const data = (await res.json()) as Partial<FeedPublico>;
    const lojasPermitidas = (process.env.PEGA_LOJAS || "")
      .split(",")
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean);

    const todasOfertas = Array.isArray(data.ofertas) ? data.ofertas : [];
    const ofertas =
      lojasPermitidas.length > 0
        ? todasOfertas.filter((o) => lojasPermitidas.includes(o.loja.toLowerCase()))
        : todasOfertas;

    // Recalcula contadores de categorias e lojas com base nas ofertas filtradas
    const catMap = new Map<string, number>();
    const lojaMap = new Map<string, { id: string; nome: string; total: number }>();
    for (const o of ofertas) {
      for (const n of o.nichos || []) {
        catMap.set(n, (catMap.get(n) || 0) + 1);
      }
      const atual = lojaMap.get(o.loja);
      if (atual) {
        atual.total += 1;
      } else {
        lojaMap.set(o.loja, { id: o.loja, nome: o.lojaNome, total: 1 });
      }
    }

    const categoriasOriginais = Array.isArray(data.categorias) ? data.categorias : [];
    const categorias =
      lojasPermitidas.length > 0
        ? categoriasOriginais
            .map((c) => ({ ...c, total: catMap.get(c.id) || 0 }))
            .filter((c) => c.total > 0)
        : categoriasOriginais;

    const lojas =
      lojasPermitidas.length > 0
        ? Array.from(lojaMap.values()).sort((a, b) => b.total - a.total)
        : Array.isArray(data.lojas)
          ? data.lojas
          : [];

    return {
      marca: data.marca ?? fallback.marca,
      ofertas,
      categorias,
      lojas,
    };
  } catch {
    return fallback;
  }
}

/** Prioriza produtos de maior valor para afiliado (ticket maior + desconto real + foto). */
function scoreAfiliado(o: OfertaPublica): number {
  const preco = o.preco || 0;
  const desconto = Math.max(o.desconto || 0, 5);
  const bonusFoto = o.imagemUrl ? 1.25 : 0.5;
  const bonusMenorPreco = o.menorPreco ? 1.2 : 1;
  return preco * (desconto + 15) * bonusFoto * bonusMenorPreco;
}

export default async function HomePage() {
  const feed = await carregarFeed();
  const destaque =
    [...feed.ofertas].sort((a, b) => scoreAfiliado(b) - scoreAfiliado(a))[0] ?? null;

  return (
    <div id="topo">
      <ApolloHeader nome={feed.marca.nome} totalOfertas={feed.ofertas.length} />

      <main>
        {/* 1. Hero full-viewport */}
        <section className="ap-hero" aria-labelledby="hero-title">
          <div className="ap-wrap ap-hero-grid">
            <div className="ap-hero-content ap-reveal">
              <span className="ap-eyebrow" style={{ color: "rgba(255,255,255,0.72)" }}>
                Garimpo diário · Ofertas verificadas
              </span>
              <h1 id="hero-title" className="ap-hero-title">
                Preços que realmente baixaram.
              </h1>
              <p className="ap-hero-sub">
                A gente acompanha o mercado o dia inteiro e separa só o que vale a pena comprar de
                verdade — com cupom e link direto para a loja oficial.
              </p>
              <div className="ap-hero-actions">
                <a href="#ofertas" className="ap-btn-outline ap-btn-hero">
                  Ver ofertas de hoje ({feed.ofertas.length})
                </a>
                <a
                  href="#transparencia"
                  className="ap-eyebrow"
                  style={{ color: "rgba(255,255,255,0.78)" }}
                >
                  Como funciona →
                </a>
              </div>
            </div>

            {destaque && (
              <article
                className="ap-hero-feature ap-reveal ap-reveal-delay-1"
                aria-label="Produto destaque do dia"
              >
                <a
                  href={destaque.urlAfiliado}
                  target="_blank"
                  rel="sponsored noopener noreferrer"
                  className="ap-hero-feature-media"
                >
                  {destaque.imagemUrl ? (
                    <img src={destaque.imagemUrl} alt={destaque.titulo} draggable={false} />
                  ) : null}
                </a>

                <div className="ap-hero-feature-body">
                  <div className="ap-hero-feature-kicker">
                    <span className="ap-eyebrow" style={{ color: "rgba(255,255,255,0.65)" }}>
                      Achado do dia · {destaque.lojaNome}
                    </span>
                    {destaque.desconto > 0 && (
                      <span className="ap-hero-badge">-{destaque.desconto}%</span>
                    )}
                  </div>
                  <h2 className="ap-hero-feature-title">{destaque.titulo}</h2>
                  {destaque.cupom && (
                    <span style={{ fontSize: "11px", color: "rgba(255,255,255,0.75)" }}>
                      Cupom: <strong>{destaque.cupom}</strong> (no carrinho)
                    </span>
                  )}
                  <div className="ap-hero-feature-foot">
                    <div>
                      {destaque.precoAntigoFormatado && (
                        <span
                          className="ap-tabular"
                          style={{
                            display: "block",
                            fontSize: "12px",
                            color: "rgba(255,255,255,0.55)",
                            textDecoration: "line-through",
                          }}
                        >
                          {destaque.precoAntigoFormatado}
                        </span>
                      )}
                      <span
                        className="ap-tabular"
                        style={{ fontSize: "24px", fontWeight: 500, color: "#ffffff" }}
                      >
                        {destaque.precoFormatado}
                      </span>
                    </div>
                    <a
                      href={destaque.urlAfiliado}
                      target="_blank"
                      rel="sponsored noopener noreferrer"
                      className="ap-btn-outline ap-btn-sm ap-btn-hero"
                    >
                      Ver oferta →
                    </a>
                  </div>
                </div>
              </article>
            )}
          </div>

          <div className="ap-hero-bar">
            <span>R/26 — {feed.marca.nome}</span>
            <a href="#ofertas">↓ Scroll</a>
          </div>
        </section>

        {/* Faixa de confiança editorial */}
        <section className="ap-trust-strip" aria-label="Garantias da curadoria">
          <div className="ap-wrap ap-trust-grid">
            <div className="ap-trust-item">
              <span className="ap-trust-label">01 · Lojas oficiais</span>
              <span className="ap-trust-desc">Redirecionamento direto para o varejista</span>
            </div>
            <div className="ap-trust-item">
              <span className="ap-trust-label">02 · Quedas verificadas</span>
              <span className="ap-trust-desc">Filtro contínuo contra falsos descontos</span>
            </div>
            <div className="ap-trust-item">
              <span className="ap-trust-label">03 · Zero custo extra</span>
              <span className="ap-trust-desc">Você paga exatamente o preço da loja</span>
            </div>
            <div className="ap-trust-item">
              <span className="ap-trust-label">04 · Radar em tempo real</span>
              <span className="ap-trust-desc">Vitrine sincronizada a cada 60 segundos</span>
            </div>
          </div>
        </section>

        {/* 2. Featured / Catálogo */}
        <VitrineCatalogo
          ofertas={feed.ofertas}
          categorias={feed.categorias}
          lojas={feed.lojas}
        />

        {/* 3. Banner full-width */}
        <section className="ap-wrap ap-banner-wrap" aria-label="Curadoria diária">
          <a href="#ofertas" className="ap-banner">
            <div className="ap-banner-inner">
              <span className="ap-eyebrow" style={{ color: "rgba(255,255,255,0.9)" }}>
                Curadoria verificada
              </span>
              <div style={{ maxWidth: "34rem" }}>
                <p className="ap-display" style={{ fontSize: "clamp(1.5rem, 3vw, 2.5rem)", lineHeight: 1.1 }}>
                  Links diretos para as lojas oficiais, com histórico de preço monitorado.
                </p>
              </div>
            </div>
          </a>
        </section>

        {/* 4. Spotlight */}
        {destaque && (
          <section id="destaque" className="ap-wrap ap-spotlight" aria-labelledby="spotlight-title">
            <div className="ap-spotlight-text">
              <span className="ap-eyebrow" style={{ marginBlockEnd: "0.75rem" }}>
                Destaque do radar · {destaque.lojaNome}
                {destaque.desconto > 0 ? ` · -${destaque.desconto}%` : ""}
              </span>
              <h2 id="spotlight-title" className="ap-spotlight-title">
                {destaque.titulo}
              </h2>
              <div className="ap-spotlight-copy">
                <p>
                  Preço atual: <strong style={{ color: "var(--ink)" }}>{destaque.precoFormatado}</strong>
                  {destaque.precoAntigoFormatado ? ` (antes ${destaque.precoAntigoFormatado})` : ""}
                </p>
                {destaque.cupom && (
                  <p>
                    Cupom: <strong style={{ color: "var(--ink)" }}>{destaque.cupom}</strong> — valor
                    considera o código aplicado no carrinho.
                  </p>
                )}
                <p>
                  Os preços são capturados no momento da oferta e podem sofrer alteração na loja
                  oficial sem aviso prévio.
                </p>
              </div>
              <a
                href={destaque.urlAfiliado}
                target="_blank"
                rel="sponsored noopener noreferrer"
                className="ap-btn-outline"
                style={{ paddingInline: "2.5rem" }}
              >
                Ver oferta destaque
              </a>
            </div>

            <div className="ap-spotlight-media">
              {destaque.imagemUrl ? (
                <img src={destaque.imagemUrl} alt={destaque.titulo} loading="lazy" draggable={false} />
              ) : (
                <span className="ap-eyebrow">{destaque.lojaNome}</span>
              )}
            </div>
          </section>
        )}

        {/* 5. Early Access / Alertas */}
        <section id="alertas" className="ap-wrap" style={{ paddingBlock: "2.5rem 4rem" }}>
          <div className="ap-early">
            <div className="ap-early-box">
              <h2 className="ap-early-title">{feed.marca.nome}.</h2>
              <span
                className="ap-eyebrow"
                style={{ marginBlockStart: "0.85rem", color: "rgba(255,255,255,0.85)" }}
              >
                Receba alertas de queda de preço
              </span>
              <p
                style={{
                  marginBlockStart: "0.75rem",
                  fontSize: "13px",
                  lineHeight: 1.6,
                  color: "rgba(255,255,255,0.75)",
                  maxWidth: "36ch",
                }}
              >
                Entre na lista para receber apenas as melhores oportunidades e cupons antes que o
                estoque acabe.
              </p>
              <EarlyAccessForm />
            </div>
          </div>
        </section>
      </main>

      {/* 6. Footer */}
      <footer id="transparencia" className="ap-footer ap-wrap">
        <div className="ap-footer-grid">
          <div className="ap-footer-brand">
            <div className="ap-footer-logo" aria-hidden="true">
              {feed.marca.nome.charAt(0).toUpperCase()}
            </div>
          </div>

          <div className="ap-footer-cols">
            <div>
              <h4>Radar</h4>
              <ul>
                <li>
                  <a href="#ofertas">Todas as ofertas</a>
                </li>
                <li>
                  <a href="#destaque">Destaque do dia</a>
                </li>
                <li>
                  <a href="#alertas">Alertas por e-mail</a>
                </li>
              </ul>
            </div>

            <div>
              <h4>Transparência</h4>
              <ul>
                <li>Links de afiliado oficiais</li>
                <li>Preços sujeitos à loja</li>
                <li>Cupons aplicados no carrinho</li>
              </ul>
            </div>

            <div>
              <h4>Sobre</h4>
              <ul>
                <li>{feed.marca.nome}</li>
                <li>{feed.marca.arroba}</li>
                <li>Atualização a cada 60s</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="ap-footer-bottom">
          <span>
            © {new Date().getFullYear()} {feed.marca.nome}. Participamos de programas de afiliados —
            você não paga nada a mais ao comprar pelos nossos links.
          </span>
          <span>Preços e estoques são de responsabilidade das lojas oficiais.</span>
        </div>
      </footer>
    </div>
  );
}
