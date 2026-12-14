import { Flame } from "lucide-react";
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
        "Quedas de preço, descontos reais e cupons verificados direto das lojas oficiais.",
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

  return (
    <div className="gs-page">
      <header className="gs-header">
        <div className="gs-container gs-header-inner">
          <a href="#ofertas" className="gs-brand">
            <span className="gs-brand-mark">
              <Flame size={18} aria-hidden="true" />
            </span>
            <span>
              <span className="gs-brand-name">{feed.marca.nome}</span>
              <span className="gs-brand-tag">{feed.marca.arroba}</span>
            </span>
          </a>

          <nav aria-label="Navegação principal" className="gs-nav">
            <a href="#ofertas">Ofertas</a>
            <a href="#transparencia">Como funciona</a>
            <span className="gs-live-pill">
              <span className="gs-live-dot" aria-hidden="true" />
              {feed.ofertas.length} no radar
            </span>
          </nav>
        </div>
      </header>

      <section className="gs-hero" aria-labelledby="gs-hero-title">
        <div className="gs-container gs-hero-grid">
          <div className="fade-up">
            <span className="gs-kicker">Radar de ofertas atualizado automaticamente</span>
            <h1 id="gs-hero-title" className="gs-h1">
              {feed.marca.nome}
            </h1>
            <p className="gs-lead">{feed.marca.subtitulo}</p>
          </div>

          <aside className="gs-disclaimer-box fade-up" aria-label="Aviso sobre preços e cupons">
            <strong>Transparência nos preços</strong>
            Os valores exibidos são capturados no momento da oferta e podem sofrer alteração na loja.
            Em produtos com cupom, o preço anunciado considera o código aplicado no carrinho.
          </aside>
        </div>
      </section>

      <main className="gs-main">
        <div className="gs-container">
          <VitrineCatalogo
            ofertas={feed.ofertas}
            categorias={feed.categorias}
            lojas={feed.lojas}
          />
        </div>
      </main>

      <footer className="gs-footer" id="transparencia">
        <div className="gs-container gs-footer-inner">
          <div>
            <strong style={{ color: "var(--gs-ink)" }}>{feed.marca.nome}</strong>
            <p style={{ marginBlockStart: "0.35rem", lineHeight: 1.55 }}>
              Participamos de programas de afiliados: ao comprar pelos links desta página, você não
              paga nada a mais e ajuda a manter o radar de ofertas no ar.
            </p>
          </div>
          <p style={{ lineHeight: 1.55 }}>
            Preços e estoques são de responsabilidade das lojas oficiais e podem mudar sem aviso
            prévio. Sempre confira o valor final e aplique o cupom no checkout.
          </p>
        </div>
      </footer>
    </div>
  );
}
