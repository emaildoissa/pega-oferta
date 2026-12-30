import { MessageCircle } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { HeroDestaque } from "@/components/hero-destaque";
import { FaixaReels } from "@/components/faixa-reels";
import { CuponsAtivos, type CupomPublico } from "@/components/cupons-ativos";
import {
  VitrineCatalogo,
  type OfertaPublica,
  type CategoriaPublica,
} from "@/components/vitrine-catalogo";
import reelsCatalogoBruto from "@/data/reels-catalogo.json";
import {
  mesclarReelsComOfertas,
  type ReelCatalogoBruto,
} from "@/lib/reels";
import {
  BRAND_DEFAULT_HANDLE,
  WHATSAPP_GROUP_URL,
  normalizarArroba,
} from "@/lib/site-config";

export const revalidate = 60;

interface CupomApiBruto {
  id?: string;
  codigo?: string;
  loja?: string;
  descricao?: string;
  valor_minimo?: number;
  valorMinimo?: number;
  status?: string;
  validade?: string;
}

interface FeedPublico {
  marca: {
    nome: string;
    subtitulo: string;
    arroba: string;
  };
  ofertas: OfertaPublica[];
  categorias: CategoriaPublica[];
  lojas: Array<{ id: string; nome: string; total: number }>;
  cupons: CupomPublico[];
}

async function carregarFeed(): Promise<FeedPublico> {
  const apiUrl = process.env.PEGA_API_URL?.trim();
  const fallback: FeedPublico = {
    marca: {
      nome: "garimpo.mercado",
      subtitulo: "Achados, ofertas verificadas e cupons direto do Mercado Livre",
      arroba: BRAND_DEFAULT_HANDLE,
    },
    ofertas: [],
    categorias: [],
    lojas: [],
    cupons: [],
  };
  if (!apiUrl) return fallback;

  const lojasPermitidas = (process.env.PEGA_LOJAS || "")
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);

  try {
    const res = await fetch(apiUrl, { next: { revalidate: 60 } });
    if (!res.ok) return fallback;
    const data = (await res.json()) as Partial<FeedPublico> & {
      cupons?: CupomApiBruto[];
    };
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

    const normalizar = (texto: string) =>
      texto
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, " ")
        .trim();

    const encontrarOfertaVinculada = (
      lojaId: string,
      codigo: string,
      descricao: string
    ): OfertaPublica | undefined => {
      const porCodigo = ofertas.find(
        (o) =>
          o.loja.toLowerCase() === lojaId &&
          (o.cupom || "").trim().toUpperCase() === codigo
      );
      if (porCodigo) return porCodigo;

      const descNorm = normalizar(descricao);
      if (descNorm.length < 18) return undefined;
      const prefixo = descNorm.slice(0, 32);
      return ofertas.find((o) => {
        if (o.loja.toLowerCase() !== lojaId) return false;
        const titNorm = normalizar(o.titulo);
        return titNorm.includes(prefixo) || descNorm.includes(titNorm.slice(0, 32));
      });
    };

    const cuponsVistos = new Set<string>();
    const cupons: CupomPublico[] = [];

    const cuponsBrutos = Array.isArray(data.cupons) ? data.cupons : [];
    for (const c of cuponsBrutos) {
      const codigo = (c.codigo || "").trim().toUpperCase();
      const lojaId = (c.loja || "mercadolivre").trim().toLowerCase();
      if (!codigo) continue;
      if (c.status && c.status.toLowerCase() !== "ativo") continue;
      if (lojasPermitidas.length > 0 && !lojasPermitidas.includes(lojaId)) continue;

      const chave = `${lojaId}:${codigo}`;
      if (cuponsVistos.has(chave)) continue;
      cuponsVistos.add(chave);

      const descricao = (c.descricao || "").trim();
      const ofertaVinculada = encontrarOfertaVinculada(lojaId, codigo, descricao);

      cupons.push({
        id: c.id || chave,
        codigo,
        loja: lojaId,
        descricao,
        valorMinimo: Number(c.valor_minimo ?? c.valorMinimo ?? 0) || 0,
        validade: c.validade || "",
        ofertaUrl: ofertaVinculada?.urlAfiliado,
        ofertaTitulo: ofertaVinculada?.titulo,
        ofertaPreco: ofertaVinculada?.precoFormatado,
      });
    }

    for (const o of ofertas) {
      const codigo = (o.cupom || "").trim().toUpperCase();
      if (!codigo) continue;
      const lojaId = o.loja.toLowerCase();
      const chave = `${lojaId}:${codigo}`;
      if (cuponsVistos.has(chave)) continue;
      cuponsVistos.add(chave);

      cupons.push({
        id: `ofr-cup-${o.id}`,
        codigo,
        loja: lojaId,
        descricao: o.titulo,
        valorMinimo: 0,
        ofertaUrl: o.urlAfiliado,
        ofertaTitulo: o.titulo,
        ofertaPreco: o.precoFormatado,
      });
    }

    cupons.sort((a, b) => Number(Boolean(b.ofertaUrl)) - Number(Boolean(a.ofertaUrl)));

    const marcaNome = data.marca?.nome?.trim() || fallback.marca.nome;
    const marcaSubtitulo = data.marca?.subtitulo?.trim() || fallback.marca.subtitulo;
    const marcaArroba = normalizarArroba(data.marca?.arroba);

    return {
      marca: {
        nome: marcaNome,
        subtitulo: marcaSubtitulo,
        arroba: marcaArroba,
      },
      ofertas,
      categorias,
      lojas,
      cupons: cupons.slice(0, 12),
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

interface HomePageProps {
  searchParams?: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function HomePage({ searchParams }: HomePageProps) {
  const [feed, params] = await Promise.all([
    carregarFeed(),
    searchParams ?? Promise.resolve(undefined),
  ]);

  const rawQ = params?.q;
  const buscaInicial = (Array.isArray(rawQ) ? rawQ[0] : rawQ)?.trim() || "";

  const reelsMesclados = mesclarReelsComOfertas(
    reelsCatalogoBruto as ReelCatalogoBruto[],
    feed.ofertas
  );

  const ordenadas = [...feed.ofertas].sort((a, b) => scoreAfiliado(b) - scoreAfiliado(a));
  const destaque = ordenadas[0] ?? null;
  const maiorDesconto = feed.ofertas.reduce((max, o) => Math.max(max, o.desconto || 0), 0);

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
      <SiteHeader
        nome={feed.marca.nome}
        totalOfertas={feed.ofertas.length}
        totalCupons={feed.cupons.length}
      />

      <main>
        {destaque ? (
          <HeroDestaque
            destaque={destaque}
            totalOfertas={feed.ofertas.length}
            maiorDesconto={maiorDesconto}
            totalCupons={feed.cupons.length}
          />
        ) : (
          <section id="destaque" className="gs-hero-fallback gs-wrap">
            <p className="gs-overline">Radar ao vivo</p>
            <h1 className="gs-page-title">
              {feed.marca.nome}
              <span className="gs-dot" aria-hidden="true">.</span>
            </h1>
            <p className="gs-section-sub">{feed.marca.subtitulo}</p>
          </section>
        )}

        <FaixaReels reels={reelsMesclados} />

        <CuponsAtivos cupons={feed.cupons} />

        <VitrineCatalogo
          ofertas={feed.ofertas}
          categorias={feed.categorias}
          lojas={feed.lojas}
          reels={reelsMesclados}
          buscaInicial={buscaInicial}
        />
      </main>

      <footer id="transparencia" className="gs-footer">
        <div className="gs-wrap">
          <div className="gs-footer-inner">
            <div className="gs-footer-brand">
              <img
                src="/logo.png"
                alt={feed.marca.nome}
                width={44}
                height={44}
                className="gs-footer-logo-img"
              />
              <div>
                <strong className="gs-footer-name">{feed.marca.nome}</strong>
                <p className="gs-footer-tagline">
                  Achados, quedas reais de preço e cupons direto das lojas oficiais.
                </p>
              </div>
            </div>

            <div className="gs-footer-right">
              <a
                href={WHATSAPP_GROUP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="gs-footer-wa-btn"
              >
                <MessageCircle size={16} aria-hidden="true" />
                Entrar no grupo de ofertas
              </a>
              <span className="gs-footer-handle">
                Atualização a cada 60s · {feed.marca.arroba}
              </span>
            </div>
          </div>

          <div className="gs-footer-disclaimer">
            <p>
              © {new Date().getFullYear()} {feed.marca.nome}. Links de afiliado: você não paga
              nada a mais ao comprar pelas nossas indicações.
            </p>
            <p>Preços e estoques são de responsabilidade das lojas oficiais.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
