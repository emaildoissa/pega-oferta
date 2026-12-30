import { NextResponse } from "next/server";
import { getDb, type Oferta } from "@/lib/db";

const FALLBACK_VITRINE_URL = "https://pega-oferta-psi.vercel.app/";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const db = getDb();
  const oferta = db.prepare("SELECT * FROM ofertas WHERE id = ?").get(id) as
    | Oferta
    | undefined;

  if (!oferta || !oferta.url_afiliado) {
    const vitrineUrl =
      process.env.VITRINE_PUBLIC_URL?.trim() ||
      process.env.NEXT_PUBLIC_VITRINE_URL?.trim() ||
      FALLBACK_VITRINE_URL;
    return NextResponse.redirect(vitrineUrl, { status: 302 });
  }

  db.prepare("UPDATE ofertas SET cliques = cliques + 1 WHERE id = ?").run(id);
  return NextResponse.redirect(oferta.url_afiliado, { status: 302 });
}
