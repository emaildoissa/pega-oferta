"use client";

import { useMemo, useState } from "react";
import { ArrowUpRight, Check, Copy, Flame, Search, Tag, TrendingDown, X } from "lucide-react";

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

  const temFiltroAtivo = busca.trim() !== "" || categoria !== "todas" || loja !== "todas" || soMenorPreco;

  return (
    <section aria-labelledby="titulo-ofertas" id="ofertas">
      <h2 id="titulo-ofertas" className="gs-sr-only">
        Catálogo de ofertas
      </h2>

      <div className="gs-toolbar">
        <div className="gs-toolbar-row">
          <div className="gs-search-wrap">
            <label htmlFor="gs-busca" className="gs-sr-only">
              Buscar produto, marca ou cupom
            </label>
            <Search className="gs-search-icon" size={16} aria-hidden="true" />
            <input
              id="gs-busca"
              type="search"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              placeholder="Buscar produto, marca ou cupom..."
              className="gs-input"
            />
            {busca && (
              <button
                type="button"
                onClick={() => setBusca("")}
                aria-label="Limpar busca"
                className="gs-clear-btn"
              >
                <X size={14} aria-hidden="true" />
              </button>
            )}
          </div>

          {lojas.length > 1 && (
            <div>
              <label htmlFor="gs-loja" className="gs-sr-only">
                Filtrar por loja
              </label>
              <select
                id="gs-loja"
                value={loja}
                onChange={(e) => setLoja(e.target.value)}
                className="gs-select"
              >
                <option value="todas">Todas as lojas</option>
                {lojas.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.nome} ({l.total})
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label htmlFor="gs-ordem" className="gs-sr-only">
              Ordenar ofertas
            </label>
            <select
              id="gs-ordem"
              value={ordem}
              onChange={(e) => setOrdem(e.target.value as Ordenacao)}
              className="gs-select"
            >
              <option value="recentes">Mais recentes</option>
              <option value="desconto">Maior desconto</option>
              <option value="menor_preco">Menor preço</option>
              <option value="nota">Melhor avaliação</option>
            </select>
          </div>

          <button
            type="button"
            aria-pressed={soMenorPreco}
            onClick={() => setSoMenorPreco((v) => !v)}
            className="gs-toggle-btn"
          >
            <TrendingDown size={15} aria-hidden="true" />
            <span>Menor preço</span>
          </button>
        </div>

        {categorias.length > 0 && (
          <div className="gs-categories" role="group" aria-label="Filtrar por categoria">
            <button
              type="button"
              aria-pressed={categoria === "todas"}
              onClick={() => setCategoria("todas")}
              className="gs-chip"
            >
              Todas ({ofertas.length})
            </button>
            {categorias.map((c) => (
              <button
                key={c.id}
                type="button"
                aria-pressed={categoria === c.id}
                onClick={() => setCategoria(c.id)}
                className="gs-chip"
              >
                {c.nome} ({c.total})
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="gs-meta-bar">
        <p>
          Exibindo <strong>{filtradas.length}</strong>{" "}
          {filtradas.length === 1 ? "oferta ativa" : "ofertas ativas"}
        </p>
        {temFiltroAtivo && (
          <button
            type="button"
            onClick={() => {
              setBusca("");
              setCategoria("todas");
              setLoja("todas");
              setSoMenorPreco(false);
            }}
            className="gs-link-reset"
          >
            Limpar filtros
          </button>
        )}
      </div>

      {filtradas.length === 0 ? (
        <div className="gs-empty">
          <Tag size={28} aria-hidden="true" style={{ marginInline: "auto", color: "var(--gs-accent)" }} />
          <p style={{ marginBlockStart: "0.75rem", fontWeight: 700 }}>
            {ofertas.length === 0
              ? "Nenhuma oferta carregada no momento."
              : "Nenhuma oferta combinou com esses filtros."}
          </p>
          <p style={{ marginBlockStart: "0.35rem", fontSize: "0.875rem", color: "var(--gs-ink-muted)" }}>
            {ofertas.length === 0
              ? "Verifique se a variável PEGA_API_URL está apontando para o seu Pega Oferta."
              : "Tente limpar a busca ou escolher outra categoria."}
          </p>
        </div>
      ) : (
        <div className="gs-grid">
          {filtradas.map((o, index) => (
            <article
              key={o.id}
              className="gs-card fade-up"
              style={{ animationDelay: `${Math.min(index * 40, 600)}ms` }}
            >
              <div className="gs-card-media">
                {o.imagemUrl ? (
                  <img src={o.imagemUrl} alt={o.titulo} loading="lazy" />
                ) : (
                  <div className="gs-card-placeholder" aria-hidden="true">
                    <Flame size={28} opacity={0.35} />
                  </div>
                )}

                <div className="gs-badges-left">
                  <span className="gs-badge gs-badge-store">{o.lojaNome}</span>
                  {o.desconto > 0 && <span className="gs-badge gs-badge-discount">-{o.desconto}%</span>}
                </div>

                {o.menorPreco && (
                  <div className="gs-badges-right">
                    <span className="gs-badge gs-badge-low">
                      <TrendingDown size={12} aria-hidden="true" />
                      Menor preço
                    </span>
                  </div>
                )}
              </div>

              <div className="gs-card-body">
                <div>
                  <h3 className="gs-card-title">{o.titulo}</h3>

                  {o.cupom && (
                    <div className="gs-coupon-block">
                      <span className="gs-coupon-note">Valor com cupom aplicado no carrinho</span>
                      <button
                        type="button"
                        onClick={() => copiarCupom(o.id, o.cupom)}
                        className="gs-coupon-btn"
                        aria-label={`Copiar cupom ${o.cupom}`}
                      >
                        <span>Cupom: {o.cupom}</span>
                        {cupomCopiado === o.id ? (
                          <Check size={14} aria-hidden="true" style={{ color: "var(--gs-ok)" }} />
                        ) : (
                          <Copy size={13} aria-hidden="true" />
                        )}
                      </button>
                    </div>
                  )}
                </div>

                <div className="gs-card-footer">
                  <div>
                    {o.precoAntigoFormatado && (
                      <span className="gs-price-old">{o.precoAntigoFormatado}</span>
                    )}
                    <span className="gs-price-now">
                      {o.preco > 0 ? o.precoFormatado : "Ver preço"}
                    </span>
                  </div>

                  <a
                    href={o.urlAfiliado}
                    target="_blank"
                    rel="sponsored noopener noreferrer"
                    className="gs-cta"
                  >
                    <span>Ver oferta</span>
                    <ArrowUpRight size={15} aria-hidden="true" />
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
