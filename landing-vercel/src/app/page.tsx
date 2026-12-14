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
    return {
      marca: data.marca ?? fallback.marca,
      ofertas: Array.isArray(data.ofertas) ? data.ofertas : [],
      categorias: Array.isArray(data.categorias) ? data.categorias : [],
      lojas: Array.isArray(data.lojas) ? data.lojas : [],
    };
  } catch {
    return fallback;
  }
}

export default async function HomePage() {
  const feed = await carregarFeed();
  const destaque =
    [...feed.ofertas].sort((a, b) => b.desconto - a.desconto || b.nota - a.nota)[0] ?? null;

  return (
    <div id="topo">
      <ApolloHeader nome={feed.marca.nome} totalOfertas={feed.ofertas.length} />

      <main>
        {/* 1. Hero full-viewport */}
        <section className="ap-hero" aria-labelledby="hero-title">
          <div className="ap-wrap ap-hero-grid">
            <div className="ap-hero-content">
              <span className="ap-eyebrow" style={{ color: "rgba(255,255,255,0.65)" }}>
                Curadoria de ofertas · Atualização contínua
              </span>
              <h1 id="hero-title" className="ap-hero-title">
                Quedas reais, sem ruído.
              </h1>
              <p className="ap-hero-sub">{feed.marca.subtitulo}</p>
              <div style={{ marginBlockStart: "2rem" }}>
                <a
                  href="#ofertas"
                  className="ap-btn-outline"
                  style={{
                    borderColor: "rgba(255,255,255,0.35)",
                    color: "#ffffff",
                  }}
                >
                  Explorar radar ({feed.ofertas.length})
                </a>
              </div>
            </div>

            {destaque && (
              <article className="ap-hero-feature" aria-label="Produto destaque do dia">
                <a
                  href={destaque.urlAfiliado}
                  target="_blank"
                  rel="sponsored noopener noreferrer"
                  className="ap-hero-feature-media"
                >
                  {destaque.imagemUrl ? (
                    <img src={destaque.imagemUrl} alt={destaque.titulo} draggable={false} />
                  ) : null}
                  <div className="ap-card-meta">
                    <span className="ap-tag">Destaque · {destaque.lojaNome}</span>
                    {destaque.desconto > 0 && (
                      <span className="ap-tag ap-tag-dark">-{destaque.desconto}%</span>
                    )}
                  </div>
                </a>

                <div className="ap-hero-feature-body">
                  <span className="ap-eyebrow" style={{ color: "rgba(255,255,255,0.6)" }}>
                    Maior queda no radar
                  </span>
                  <h2 className="ap-hero-feature-title">{destaque.titulo}</h2>
                  {destaque.cupom && (
                    <span style={{ fontSize: "11px", color: "rgba(255,255,255,0.7)" }}>
                      Cupom: <strong>{destaque.cupom}</strong> (aplicado no carrinho)
                    </span>
                  )}
                  <div className="ap-hero-feature-foot">
                    <div>
                      {destaque.precoAntigoFormatado && (
                        <span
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
                      <span style={{ fontSize: "22px", fontWeight: 600, color: "#ffffff" }}>
                        {destaque.precoFormatado}
                      </span>
                    </div>
                    <a
                      href={destaque.urlAfiliado}
                      target="_blank"
                      rel="sponsored noopener noreferrer"
                      className="ap-btn-outline ap-btn-sm"
                      style={{ borderColor: "rgba(255,255,255,0.35)", color: "#ffffff" }}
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
