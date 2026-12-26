export const WHATSAPP_GROUP_URL =
  process.env.NEXT_PUBLIC_WHATSAPP_GROUP_URL?.trim() ||
  "https://chat.whatsapp.com/JYKU9MZT4S04iM2gL14J5m";

export const BRAND_DEFAULT_HANDLE =
  process.env.NEXT_PUBLIC_BRAND_HANDLE?.trim() || "@garimpo.mercado";

const FALLBACK_PRODUCTION_URL = "https://pega-oferta-psi.vercel.app";

/**
 * Resolve a URL canônica de produção, evitando URLs temporárias de preview da Vercel.
 * Quando o domínio .com.br for configurado, basta definir NEXT_PUBLIC_SITE_URL na Vercel
 * (ou usar o domínio principal via VERCEL_PROJECT_PRODUCTION_URL).
 */
export function getSiteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (explicit) {
    return explicit.replace(/\/+$/, "");
  }

  const vercelProd = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (vercelProd) {
    const normalized = vercelProd.startsWith("http")
      ? vercelProd
      : `https://${vercelProd}`;
    return normalized.replace(/\/+$/, "");
  }

  return FALLBACK_PRODUCTION_URL;
}

export function normalizarArroba(arroba?: string | null): string {
  const clean = (arroba || "").trim();
  if (!clean || clean.toLowerCase() === "@pegaoferta") {
    return BRAND_DEFAULT_HANDLE;
  }
  return clean;
}

export function parsePrecoBR(valor?: string | null): number | null {
  if (!valor) return null;
  const limpo = valor
    .replace(/[^\d.,]/g, "")
    .replace(/\.(?=\d{3}(?:[.,]|$))/g, "")
    .replace(",", ".");
  const parsed = Number.parseFloat(limpo);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
}

export function formatarBRL(valor: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(valor);
}

export function calcularEconomia(
  precoAtual: number,
  precoAntigoFormatado?: string | null
): number | null {
  if (!precoAtual || precoAtual <= 0) return null;
  const antigo = parsePrecoBR(precoAntigoFormatado);
  if (!antigo || antigo <= precoAtual) return null;
  const diff = antigo - precoAtual;
  return diff >= 1 ? diff : null;
}

export function montarLinkCompartilharWhatsApp(params: {
  titulo: string;
  precoFormatado: string;
  precoAntigoFormatado?: string | null;
  desconto?: number;
  cupom?: string;
  urlAfiliado: string;
}): string {
  const partes: string[] = [`*Achado no garimpo.mercado:* ${params.titulo}`];

  if (params.precoFormatado) {
    const linhaPreco = params.precoAntigoFormatado
      ? `*Preço:* ${params.precoFormatado} (antes ${params.precoAntigoFormatado}${
          params.desconto && params.desconto > 0 ? ` · -${params.desconto}% OFF` : ""
        })`
      : `*Preço:* ${params.precoFormatado}`;
    partes.push(linhaPreco);
  }

  if (params.cupom) {
    partes.push(`*Cupom:* ${params.cupom}`);
  }

  partes.push(`*Link da oferta:* ${params.urlAfiliado}`);
  partes.push(`*Grupo de ofertas:* ${WHATSAPP_GROUP_URL}`);

  return `https://wa.me/?text=${encodeURIComponent(partes.join("\n"))}`;
}

export function formatarNomeLoja(lojaId: string): string {
  const mapa: Record<string, string> = {
    mercadolivre: "Mercado Livre",
    amazon: "Amazon",
    shopee: "Shopee",
    magalu: "Magalu",
    kabum: "KaBuM!",
    aliexpress: "AliExpress",
  };
  return mapa[lojaId.toLowerCase()] || lojaId;
}
