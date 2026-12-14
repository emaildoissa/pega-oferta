import { NextResponse } from "next/server";
import { getConfigOperacao, getDb, type Oferta } from "@/lib/db";
import { getDbV3, isMenorPrecoHistorico, type Cupom } from "@/lib/db-v3";
import { formatarMoeda, NOMES_LOJAS, type LojaDetectada } from "@/lib/afiliado";
import { classificarNichos, NICHOS_POR_ID } from "@/lib/nichos";
import { descontoDaOferta, notaOferta } from "@/lib/nota-oferta";

export const dynamic = "force-dynamic";

export function GET() {
  const db = getDb();
  const dbV3 = getDbV3();
  const config = getConfigOperacao();

  const ofertasRaw = db
    .prepare(
      `SELECT * FROM ofertas
       WHERE status IN ('nova', 'aprovada', 'enviada')
         AND exemplo = 0
         AND url_afiliado IS NOT NULL
         AND trim(url_afiliado) != ''
       ORDER BY criado_em DESC
       LIMIT 120`
    )
    .all() as unknown as Oferta[];

  const cuponsRaw = dbV3
    .prepare("SELECT * FROM cupons WHERE status IN ('ativo', 'acabando') ORDER BY criado_em DESC LIMIT 8")
    .all() as unknown as Cupom[];

  const contagemCategorias = new Map<string, number>();
  const contagemLojas = new Map<string, number>();

  const ofertas = ofertasRaw.map((o) => {
    const nichos = classificarNichos(o.titulo);
    for (const n of nichos) {
      contagemCategorias.set(n, (contagemCategorias.get(n) || 0) + 1);
    }
    const lojaId = o.loja || "outra";
    contagemLojas.set(lojaId, (contagemLojas.get(lojaId) || 0) + 1);

    const desconto = descontoDaOferta(o);
    const { nota } = notaOferta(o);
    const menorPreco = isMenorPrecoHistorico(o.hash_dedup, o.preco);

    return {
      id: o.id,
      titulo: o.titulo,
      loja: lojaId,
      lojaNome: NOMES_LOJAS[(lojaId as LojaDetectada) || "outra"] || lojaId,
      preco: o.preco,
      precoFormatado: formatarMoeda(o.preco),
      precoAntigoFormatado: o.preco_antigo && o.preco_antigo > o.preco ? formatarMoeda(o.preco_antigo) : null,
      desconto,
      cupom: o.cupom || "",
      imagemUrl: o.imagem_url || "",
      urlAfiliado: o.url_afiliado,
      nichos,
      nota,
      menorPreco,
      criadoEm: o.criado_em,
    };
  });

  const categorias = [...contagemCategorias.entries()]
    .map(([id, total]) => ({
      id,
      nome: NICHOS_POR_ID.get(id)?.nome || id,
      total,
    }))
    .sort((a, b) => b.total - a.total);

  const lojas = [...contagemLojas.entries()]
    .map(([id, total]) => ({
      id,
      nome: NOMES_LOJAS[(id as LojaDetectada) || "outra"] || id,
      total,
    }))
    .sort((a, b) => b.total - a.total);

  return NextResponse.json(
    {
      atualizadoEm: new Date().toISOString(),
      marca: {
        nome: config.nome_vitrine || "garimpo.mercado",
        subtitulo:
          config.subtitulo_vitrine ||
          "Quedas de preço, descontos reais e cupons verificados direto das lojas oficiais.",
        arroba: config.arroba_marca || "@garimpo.mercado",
      },
      ofertas,
      categorias,
      lojas,
      cupons: cuponsRaw,
    },
    {
      headers: {
        "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
      },
    }
  );
}
