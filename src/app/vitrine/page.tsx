import { getConfigOperacao, getDb, type Oferta } from "@/lib/db";
import { getDbV3, isMenorPrecoHistorico, type Cupom } from "@/lib/db-v3";
import { formatarMoeda, NOMES_LOJAS, type LojaDetectada } from "@/lib/afiliado";
import { classificarNichos, NICHOS_POR_ID } from "@/lib/nichos";
import { descontoDaOferta, notaOferta } from "@/lib/nota-oferta";
import { VitrineCupons } from "@/components/vitrine-cupons";
import { VitrineCatalogo, type OfertaVitrine } from "@/components/vitrine-catalogo";
import { Flame } from "lucide-react";
import "./vitrine.css";

export const dynamic = "force-dynamic";

export default function VitrinePage() {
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

  const cuponsAtivos = dbV3
    .prepare("SELECT * FROM cupons WHERE status IN ('ativo', 'acabando') ORDER BY criado_em DESC LIMIT 8")
    .all() as unknown as Cupom[];

  const contagemCategorias = new Map<string, number>();
  const contagemLojas = new Map<string, number>();

  const ofertas: OfertaVitrine[] = ofertasRaw.map((o) => {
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

  return (
    <div className="gs-page">
      <header className="gs-header">
        <div className="gs-container gs-header-inner">
          <a href="#ofertas" className="gs-brand">
            <span className="gs-brand-mark">
              {config.logo_data_url ? (
                <img src={config.logo_data_url} alt="" />
              ) : (
                <Flame size={18} aria-hidden="true" />
              )}
            </span>
            <span>
              <span className="gs-brand-name">{config.nome_vitrine}</span>
              <span className="gs-brand-tag">{config.arroba_marca || "@garimpo.mercado"}</span>
            </span>
          </a>

          <nav aria-label="Navegação principal" className="gs-nav">
            <a href="#ofertas">Ofertas</a>
            {cuponsAtivos.length > 0 && <a href="#cupons">Cupons</a>}
            <a href="#transparencia">Como funciona</a>
            <span className="gs-live-pill">
              <span className="gs-live-dot" aria-hidden="true" />
              {ofertas.length} no radar
            </span>
          </nav>
        </div>
      </header>

      <section className="gs-hero" aria-labelledby="gs-hero-title">
        <div className="gs-container gs-hero-grid">
          <div>
            <span className="gs-kicker">Radar de ofertas atualizado automaticamente</span>
            <h1 id="gs-hero-title" className="gs-h1">
              {config.nome_vitrine}
            </h1>
            <p className="gs-lead">
              {config.subtitulo_vitrine ||
                "Quedas de preço, descontos reais e cupons verificados direto das lojas oficiais."}
            </p>
          </div>

          <aside className="gs-disclaimer-box" aria-label="Aviso sobre preços e cupons">
            <strong>Transparência nos preços</strong>
            Os valores exibidos são capturados no momento da oferta e podem sofrer alteração na loja.
            Em produtos com cupom, o preço anunciado considera o código aplicado no carrinho.
          </aside>
        </div>
      </section>

      <main className="gs-main">
        <div className="gs-container">
          {cuponsAtivos.length > 0 && (
            <section id="cupons" aria-label="Cupons ativos" style={{ marginBlockEnd: "2rem" }}>
              <VitrineCupons cuponsIniciais={cuponsAtivos.map((c) => ({ ...c }))} />
            </section>
          )}

          <VitrineCatalogo ofertas={ofertas} categorias={categorias} lojas={lojas} />
        </div>
      </main>

      <footer className="gs-footer" id="transparencia">
        <div className="gs-container gs-footer-inner">
          <div>
            <strong style={{ color: "var(--gs-ink)" }}>{config.nome_vitrine}</strong>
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
