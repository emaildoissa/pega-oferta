import { formatarBRL } from "@/lib/site-config";
import type { OfertaPublica } from "@/components/vitrine-catalogo";

export interface ReelCatalogoBruto {
  episode: number;
  codigo: string;
  ofertaId: string;
  dataBrt: string;
  titulo: string;
  loja: string;
  lojaNome: string;
  preco: number;
  precoAntigo?: number | null;
  desconto?: number;
  cupom?: string;
  imagemUrl: string;
  urlOferta: string;
  reelUrl?: string;
}

export interface ReelVitrineItem {
  episode: number;
  codigo: string;
  codigoSemHash: string;
  ofertaId: string;
  dataBrt: string;
  dataCurta: string;
  titulo: string;
  loja: string;
  lojaNome: string;
  preco: number;
  precoFormatado: string;
  precoAntigoFormatado: string | null;
  desconto: number;
  cupom: string;
  imagemUrl: string;
  urlOferta: string;
  reelUrl: string;
  aoVivoNoFeed: boolean;
  menorPreco: boolean;
  nichos: string[];
  nota: number;
  criadoEm: string;
}

export function formatarDataCurtaBrt(dataBrt: string): string {
  const limpo = (dataBrt || "").trim();
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(limpo);
  if (!match) return limpo;
  return `${match[3]}/${match[2]}`;
}

export function normalizarCodigoReel(codigo: string): string {
  const limpo = (codigo || "").trim().toUpperCase();
  if (!limpo) return "";
  return limpo.startsWith("#") ? limpo : `#${limpo}`;
}

/**
 * Reconhece buscas por código de Reel: "#R03", "R03", "#r03", "r3", "#R2", etc.
 * Retorna o número inteiro do episódio ou null se não for código de Reel.
 */
export function extrairEpisodioDeBusca(termo: string): number | null {
  const limpo = (termo || "").trim();
  const match = /^#?r0*(\d+)$/i.exec(limpo);
  if (!match) return null;
  const ep = Number.parseInt(match[1], 10);
  return Number.isFinite(ep) && ep > 0 ? ep : null;
}

export function normalizarTextoBusca(texto: string): string {
  return (texto || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Faz o merge entre o catálogo fixo dos Reels (cauda longa > 24h)
 * e as ofertas vivas da API pública, preservando sempre o link /ir/<ofertaId>.
 */
export function mesclarReelsComOfertas(
  catalogoBruto: ReelCatalogoBruto[],
  ofertasVivas: OfertaPublica[]
): ReelVitrineItem[] {
  if (!Array.isArray(catalogoBruto) || catalogoBruto.length === 0) {
    return [];
  }

  const mapaVivas = new Map<string, OfertaPublica>();
  for (const o of ofertasVivas) {
    if (o.id) {
      mapaVivas.set(o.id, o);
    }
  }

  const ordenados = [...catalogoBruto].sort(
    (a, b) =>
      (b.episode || 0) - (a.episode || 0) ||
      (b.dataBrt || "").localeCompare(a.dataBrt || "")
  );

  return ordenados.map((item) => {
    const viva = mapaVivas.get(item.ofertaId);
    const codigo = normalizarCodigoReel(item.codigo);
    const codigoSemHash = codigo.replace(/^#+/, "");
    const dataCurta = formatarDataCurtaBrt(item.dataBrt);

    const preco = viva && viva.preco > 0 ? viva.preco : item.preco || 0;
    const precoFormatado =
      viva && viva.preco > 0 && viva.precoFormatado
        ? viva.precoFormatado
        : preco > 0
          ? formatarBRL(preco)
          : "Ver preço";

    const precoAntigoSalvo =
      typeof item.precoAntigo === "number" && item.precoAntigo > preco
        ? formatarBRL(item.precoAntigo)
        : null;

    const precoAntigoFormatado = viva
      ? viva.precoAntigoFormatado ?? precoAntigoSalvo
      : precoAntigoSalvo;

    let desconto = item.desconto || 0;
    if (viva && viva.desconto > 0) {
      desconto = viva.desconto;
    } else if (
      preco > 0 &&
      typeof item.precoAntigo === "number" &&
      item.precoAntigo > preco
    ) {
      desconto = Math.round(((item.precoAntigo - preco) / item.precoAntigo) * 100);
    }

    const cupom = (viva?.cupom || item.cupom || "").trim();
    const imagemUrl = (item.imagemUrl || viva?.imagemUrl || "").trim();
    const urlOferta = (
      item.urlOferta || `https://pega-oferta.automacao.free.nf/ir/${item.ofertaId}`
    ).trim();

    return {
      episode: item.episode,
      codigo,
      codigoSemHash,
      ofertaId: item.ofertaId,
      dataBrt: item.dataBrt,
      dataCurta,
      titulo: item.titulo,
      loja: (item.loja || viva?.loja || "mercadolivre").toLowerCase(),
      lojaNome: item.lojaNome || viva?.lojaNome || "Mercado Livre",
      preco,
      precoFormatado,
      precoAntigoFormatado,
      desconto,
      cupom,
      imagemUrl,
      urlOferta,
      reelUrl: (item.reelUrl || "").trim(),
      aoVivoNoFeed: Boolean(viva),
      menorPreco: Boolean(viva?.menorPreco),
      nichos: viva?.nichos || [],
      nota: viva?.nota || 0,
      criadoEm: viva?.criadoEm || `${item.dataBrt}T12:00:00.000Z`,
    };
  });
}
