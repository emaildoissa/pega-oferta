import { ApolloHeader } from "@/components/apollo-shell";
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
        "Achados verificados do dia com cupom e link direto para as lojas oficiais.",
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
  const ordenadas = [...feed.ofertas].sort((a, b) => scoreAfiliado(b) - scoreAfiliado(a));
  const destaque = ordenadas[0] ?? null;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: `${feed.marca.nome} — Ofertas do dia`,
    numberOfItems: ordenadas.length,
    itemListElement: ordenadas.slice(0, 20).map((o, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      item: {
        "@type": "Product",
        name: o.titulo,
        image: o.imagemUrl || undefined,
        offers: {
          "@type": "Offer",
          priceCurrency: "BRL",
          price: o.preco > 0 ? o.preco.toFixed(2) : undefined,
          availability: "https://schema.org/InStock",
          url: o.urlAfiliado,
        },
      },
    })),
  };

  return (
    <div id="topo">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ApolloHeader nome={feed.marca.nome} totalOfertas={feed.ofertas.length} />

      <main>
        {/* Hero compacto: Achado do Dia (alta conversão) */}
        {destaque && (
          <section id="destaque" className="gs-hero-section gs-wrap" aria-labelledby="hero-title">
            <article className="gs-hero-card">
              <div>
                <div className="gs-hero-badges">
                  <span className="gs-badge-yellow">Achado do dia</span>
                  {destaque.desconto > 0 && (
                    <span className="gs-badge-red">-{destaque.desconto}% OFF</span>
                  )}
                  {destaque.menorPreco && <span className="gs-badge-green">Menor preço</span>}
                </div>

                <h1 id="hero-title" className="gs-hero-title">
                  {destaque.titulo}
                </h1>

                <p className="gs-hero-sub">
                  Oferta verificada no <strong>{destaque.lojaNome}</strong>
                  {destaque.cupom ? (
                    <>
                      {" "}
                      · Use o cupom <strong>{destaque.cupom}</strong> no carrinho
                    </>
                  ) : null}
                  .
                </p>

                <div className="gs-hero-price-row gs-tabular">
                  <span className="gs-hero-price-now">{destaque.precoFormatado}</span>
                  {destaque.precoAntigoFormatado && (
                    <span className="gs-hero-price-old">{destaque.precoAntigoFormatado}</span>
                  )}
                </div>

                <div className="gs-hero-actions">
                  <a
                    href={destaque.urlAfiliado}
                    target="_blank"
                    rel="sponsored noopener noreferrer"
                    className="gs-btn-primary"
                  >
                    Pegar oferta no {destaque.lojaNome} →
                  </a>
                </div>
              </div>

              <a
                href={destaque.urlAfiliado}
                target="_blank"
                rel="sponsored noopener noreferrer"
                className="gs-hero-media"
              >
                {destaque.imagemUrl ? (
                  <img src={destaque.imagemUrl} alt={destaque.titulo} draggable={false} />
                ) : (
                  <span style={{ color: "#64748b", fontWeight: 600 }}>{destaque.lojaNome}</span>
                )}
              </a>
            </article>
          </section>
        )}

        {/* Catálogo principal de ofertas */}
        <VitrineCatalogo
          ofertas={feed.ofertas}
          categorias={feed.categorias}
          lojas={feed.lojas}
        />
      </main>

      <footer id="transparencia" className="gs-footer">
        <div className="gs-wrap">
          <div className="gs-footer-inner">
            <div className="gs-footer-brand">
              <img src="/logo.png" alt={feed.marca.nome} className="gs-footer-logo-img" />
              <div>
                <strong>{feed.marca.nome}</strong>
                <span>Achados, ofertas verificadas e cupons direto das lojas oficiais.</span>
              </div>
            </div>
            <div style={{ fontSize: "13px" }}>
              Atualização automática a cada 60s · {feed.marca.arroba}
            </div>
          </div>

          <div className="gs-footer-disclaimer">
            <span>
              © {new Date().getFullYear()} {feed.marca.nome}. Participamos de programas de afiliados
              — você não paga nada a mais ao comprar pelos nossos links.
            </span>
            <span>Preços e estoques são de responsabilidade das lojas oficiais.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
