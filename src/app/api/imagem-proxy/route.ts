import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const BLOCKED_HOSTS = /^(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|0\.0\.0\.0|\[::1\])/i;

export async function GET(req: NextRequest) {
  const raw = req.nextUrl.searchParams.get("url")?.trim() || "";
  if (!raw) {
    return NextResponse.json({ erro: "url ausente" }, { status: 400 });
  }

  let parsed: URL;
  try {
    parsed = new URL(raw);
  } catch {
    return NextResponse.json({ erro: "url invalida" }, { status: 400 });
  }

  if ((parsed.protocol !== "https:" && parsed.protocol !== "http:") || BLOCKED_HOSTS.test(parsed.hostname)) {
    return NextResponse.json({ erro: "url nao permitida" }, { status: 400 });
  }

  try {
    const res = await fetch(parsed.toString(), {
      headers: { "User-Agent": "garimpo-mercado/1.0" },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) {
      return NextResponse.json({ erro: "falha ao baixar imagem" }, { status: 502 });
    }
    const contentType = res.headers.get("content-type") || "image/jpeg";
    if (!contentType.startsWith("image/")) {
      return NextResponse.json({ erro: "conteudo nao e imagem" }, { status: 400 });
    }
    const buf = await res.arrayBuffer();
    return new NextResponse(buf, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "public, max-age=3600",
      },
    });
  } catch {
    return NextResponse.json({ erro: "erro ao buscar imagem" }, { status: 502 });
  }
}
