"use client";

import { useMemo, useState } from "react";
import { Check, Copy } from "lucide-react";

export interface OfertaPublica {
  id: string;
  titulo: string;
  loja: string;
  lojaNome: string;
  preco: number;
  precoFormatado: string;
  precoAntigoFormatado: string | null;
  desconto: number;
  cupom: string;
  imagemUrl: string;
  urlAfiliado: string;
  nichos: string[];
  nota: number;
  menorPreco: boolean;
  criadoEm: string;
}

export interface CategoriaPublica {
  id: string;
  nome: string;
  total: number;
}

type Ordenacao = "recentes" | "desconto" | "menor_preco" | "nota";

interface Props {
  ofertas: OfertaPublica[];
  categorias: CategoriaPublica[];
  lojas: Array<{ id: string; nome: string; total: number }>;
}

export function VitrineCatalogo({ ofertas, categorias, lojas }: Props) {
  const [busca, setBusca] = useState("");
  const [categoria, setCategoria] = useState("todas");
  const [loja, setLoja] = useState("todas");
  const [soMenorPreco, setSoMenorPreco] = useState(false);
  const [ordem, setOrdem] = useState<Ordenacao>("recentes");
  const [cupomCopiado, setCupomCopiado] = useState<string | null>(null);

  const filtradas = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    const lista = ofertas.filter((o) => {
      if (categoria !== "todas" && !o.nichos.includes(categoria)) return false;
      if (loja !== "todas" && o.loja !== loja) return false;
      if (soMenorPreco && !o.menorPreco) return false;
      if (termo) {
        const alvo = `${o.titulo} ${o.lojaNome} ${o.cupom}`.toLowerCase();
        if (!alvo.includes(termo)) return false;
      }
      return true;
    });

    const copia = [...lista];
    if (ordem === "desconto") {
      copia.sort((a, b) => b.desconto - a.desconto || b.nota - a.nota);
    } else if (ordem === "menor_preco") {
      copia.sort((a, b) => (a.preco || 9e9) - (b.preco || 9e9));
    } else if (ordem === "nota") {
      copia.sort((a, b) => b.nota - a.nota || b.desconto - a.desconto);
    } else {
      copia.sort((a, b) => (b.criadoEm > a.criadoEm ? 1 : -1));
    }
    return copia;
  }, [ofertas, busca, categoria, loja, soMenorPreco, ordem]);

  function copiarCupom(id: string, cupom: string) {
    navigator.clipboard?.writeText(cupom).catch(() => {});
    setCupomCopiado(id);
    setTimeout(() => setCupomCopiado((atual) => (atual === id ? null : atual)), 1800);
  }

  return (
    <section id="ofertas" className="ap-section ap-wrap" aria-labelledby="titulo-featured">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: "1rem" }}>
        <span id="titulo-featured" className="ap-eyebrow">
          Featured · Radar ao vivo
        </span>
        <span className="ap-eyebrow">{filtradas.length} itens</span>
      </div>

      <div className="ap-filter-bar">
        <label htmlFor="ap-busca" className="ap-sr-only">
          Buscar produto, marca ou cupom
        </label>
        <input
          id="ap-busca"
          type="search"
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          placeholder="Buscar produto, marca ou cupom..."
          className="ap-search-input"
        />

        {lojas.length > 1 && (
          <>
            <label htmlFor="ap-loja" className="ap-sr-only">
              Filtrar por loja
            </label>
            <select
              id="ap-loja"
              value={loja}
              onChange={(e) => setLoja(e.target.value)}
              className="ap-select"
            >
              <option value="todas">Todas as lojas</option>
              {lojas.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.nome} ({l.total})
                </option>
              ))}
            </select>
          </>
        )}

        <label htmlFor="ap-ordem" className="ap-sr-only">
          Ordenar ofertas
        </label>
        <select
          id="ap-ordem"
          value={ordem}
          onChange={(e) => setOrdem(e.target.value as Ordenacao)}
          className="ap-select"
        >
          <option value="recentes">Mais recentes</option>
          <option value="desconto">Maior desconto</option>
          <option value="menor_preco">Menor preço</option>
          <option value="nota">Melhor avaliação</option>
        </select>

        <button
          type="button"
          aria-pressed={soMenorPreco}
          onClick={() => setSoMenorPreco((v) => !v)}
          className="ap-btn-outline ap-btn-sm"
        >
          Menor preço
        </button>
      </div>

      {categorias.length > 0 && (
        <div className="ap-categories" role="group" aria-label="Categorias">
          <button
            type="button"
            aria-pressed={categoria === "todas"}
            onClick={() => setCategoria("todas")}
            className="ap-cat-btn"
          >
            Todas ({ofertas.length})
          </button>
          {categorias.map((c) => (
            <button
              key={c.id}
              type="button"
              aria-pressed={categoria === c.id}
              onClick={() => setCategoria(c.id)}
              className="ap-cat-btn"
            >
              {c.nome} ({c.total})
            </button>
          ))}
        </div>
      )}

      {filtradas.length === 0 ? (
        <div
          style={{
            padding: "4rem 1.5rem",
            textAlign: "center",
            border: "1px solid var(--line)",
            backgroundColor: "var(--bg-soft)",
          }}
        >
          <p style={{ fontSize: "15px" }}>
            {ofertas.length === 0
              ? "Nenhuma oferta carregada no momento."
              : "Nenhuma oferta combinou com esses filtros."}
          </p>
          <p style={{ marginBlockStart: "0.5rem", fontSize: "12px", color: "var(--ink-soft)" }}>
            {ofertas.length === 0
              ? "Configure PEGA_API_URL para conectar ao seu Pega Oferta."
              : "Tente limpar a busca ou selecionar outra categoria."}
          </p>
        </div>
      ) : (
        <div className="ap-grid-3">
          {filtradas.map((o) => (
            <article key={o.id} className="ap-card">
              <a
                href={o.urlAfiliado}
                target="_blank"
                rel="sponsored noopener noreferrer"
                className="ap-card-media"
              >
                {o.imagemUrl ? (
                  <img src={o.imagemUrl} alt={o.titulo} loading="lazy" draggable={false} />
                ) : (
                  <div
                    style={{
                      display: "grid",
                      placeItems: "center",
                      width: "100%",
                      height: "100%",
                      fontSize: "11px",
                      textTransform: "uppercase",
                      letterSpacing: "0.16em",
                      color: "var(--ink-soft)",
                    }}
                  >
                    {o.lojaNome}
                  </div>
                )}

                <div className="ap-card-meta">
                  <span className="ap-tag">{o.lojaNome}</span>
                  <div style={{ display: "flex", gap: "0.35rem" }}>
                    {o.desconto > 0 && <span className="ap-tag ap-tag-dark">-{o.desconto}%</span>}
                    {o.menorPreco && <span className="ap-tag">Menor preço</span>}
                  </div>
                </div>
              </a>

              <div className="ap-card-info">
                <a
                  href={o.urlAfiliado}
                  target="_blank"
                  rel="sponsored noopener noreferrer"
                  className="ap-card-title"
                >
                  {o.titulo}
                </a>

                <div className="ap-card-prices">
                  {o.precoAntigoFormatado && (
                    <span className="ap-price-old">{o.precoAntigoFormatado}</span>
                  )}
                  <span className="ap-price-now">
                    {o.preco > 0 ? o.precoFormatado : "Ver preço"}
                  </span>
                </div>

                {o.cupom && (
                  <div className="ap-coupon-line">
                    <span className="ap-coupon-hint">Valor com cupom aplicado no carrinho</span>
                    <button
                      type="button"
                      onClick={() => copiarCupom(o.id, o.cupom)}
                      className="ap-coupon-copy"
                      aria-label={`Copiar cupom ${o.cupom}`}
                    >
                      <span>{o.cupom}</span>
                      {cupomCopiado === o.id ? <Check size={12} /> : <Copy size={11} />}
                    </button>
                  </div>
                )}

                <a
                  href={o.urlAfiliado}
                  target="_blank"
                  rel="sponsored noopener noreferrer"
                  className="ap-btn-outline ap-card-cta"
                >
                  + Ver oferta na loja
                </a>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
