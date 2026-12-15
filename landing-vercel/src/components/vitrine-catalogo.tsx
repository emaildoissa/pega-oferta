"use client";

import { useMemo, useState } from "react";
import { Check, Copy, ExternalLink } from "lucide-react";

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

type Ordenacao = "destaques" | "recentes" | "desconto" | "menor_preco" | "nota";

const ITENS_POR_PAGINA = 12;

/** Ranking silencioso por maior retorno para afiliado (ticket + desconto real + foto). */
function scoreAfiliado(o: OfertaPublica): number {
  const preco = o.preco || 0;
  const desconto = Math.max(o.desconto || 0, 5);
  const bonusFoto = o.imagemUrl ? 1.25 : 0.5;
  const bonusMenorPreco = o.menorPreco ? 1.2 : 1;
  return preco * (desconto + 15) * bonusFoto * bonusMenorPreco;
}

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
  const [ordem, setOrdem] = useState<Ordenacao>("destaques");
  const [pagina, setPagina] = useState(1);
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
    if (ordem === "destaques") {
      copia.sort((a, b) => scoreAfiliado(b) - scoreAfiliado(a));
    } else if (ordem === "desconto") {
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

  const totalPaginas = Math.max(1, Math.ceil(filtradas.length / ITENS_POR_PAGINA));
  const paginaAtual = Math.min(pagina, totalPaginas);
  const visiveis = filtradas.slice(
    (paginaAtual - 1) * ITENS_POR_PAGINA,
    paginaAtual * ITENS_POR_PAGINA
  );

  function mudarPagina(nova: number) {
    setPagina(nova);
    document.getElementById("ofertas")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function copiarCupom(id: string, cupom: string) {
    navigator.clipboard?.writeText(cupom).catch(() => {});
    setCupomCopiado(id);
    setTimeout(() => setCupomCopiado((atual) => (atual === id ? null : atual)), 1800);
  }

  return (
    <section id="ofertas" className="gs-catalog gs-wrap" aria-labelledby="titulo-ofertas">
      <div className="gs-catalog-head">
        <h2 id="titulo-ofertas" className="gs-catalog-title">
          Ofertas de hoje ({filtradas.length})
        </h2>
      </div>

      <div className="gs-filter-bar">
        <label htmlFor="gs-busca" className="gs-sr-only">
          Buscar produto, marca ou cupom
        </label>
        <input
          id="gs-busca"
          type="search"
          value={busca}
          onChange={(e) => {
            setBusca(e.target.value);
            setPagina(1);
          }}
          placeholder="Buscar TV, celular, fone, cupom..."
          className="gs-input gs-search"
        />

        {lojas.length > 1 && (
          <>
            <label htmlFor="gs-loja" className="gs-sr-only">
              Filtrar por loja
            </label>
            <select
              id="gs-loja"
              value={loja}
              onChange={(e) => {
                setLoja(e.target.value);
                setPagina(1);
              }}
              className="gs-select"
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

        <label htmlFor="gs-ordem" className="gs-sr-only">
          Ordenar ofertas
        </label>
        <select
          id="gs-ordem"
          value={ordem}
          onChange={(e) => {
            setOrdem(e.target.value as Ordenacao);
            setPagina(1);
          }}
          className="gs-select"
        >
          <option value="destaques">Em destaque</option>
          <option value="recentes">Mais recentes</option>
          <option value="desconto">Maior desconto</option>
          <option value="menor_preco">Menor preço</option>
          <option value="nota">Mais relevantes</option>
        </select>

        <button
          type="button"
          aria-pressed={soMenorPreco}
          onClick={() => {
            setSoMenorPreco((v) => !v);
            setPagina(1);
          }}
          className="gs-toggle-btn"
        >
          Menor preço
        </button>
      </div>

      {categorias.length > 0 && (
        <div className="gs-categories" role="group" aria-label="Categorias">
          <button
            type="button"
            aria-pressed={categoria === "todas"}
            onClick={() => {
              setCategoria("todas");
              setPagina(1);
            }}
            className="gs-cat-pill"
          >
            Todas ({ofertas.length})
          </button>
          {categorias.map((c) => (
            <button
              key={c.id}
              type="button"
              aria-pressed={categoria === c.id}
              onClick={() => {
                setCategoria(c.id);
                setPagina(1);
              }}
              className="gs-cat-pill"
            >
              {c.nome} ({c.total})
            </button>
          ))}
        </div>
      )}

      {filtradas.length === 0 ? (
        <div className="gs-empty">
          <p style={{ fontWeight: 600 }}>
            {ofertas.length === 0
              ? "Nenhuma oferta carregada no momento."
              : "Nenhuma oferta combinou com esses filtros."}
          </p>
          <p style={{ marginTop: "0.4rem", fontSize: "13px", color: "var(--ink-soft)" }}>
            {ofertas.length === 0
              ? "Novas ofertas chegam em instantes. Atualize a página em breve."
              : "Tente limpar a busca ou escolher outra categoria."}
          </p>
        </div>
      ) : (
        <>
          <div className="gs-grid">
            {visiveis.map((o) => (
            <article key={o.id} className="gs-card">
              <a
                href={o.urlAfiliado}
                target="_blank"
                rel="sponsored noopener noreferrer"
                className="gs-card-media"
              >
                {o.imagemUrl ? (
                  <img src={o.imagemUrl} alt={o.titulo} loading="lazy" draggable={false} />
                ) : (
                  <span style={{ fontSize: "12px", color: "#64748b" }}>{o.lojaNome}</span>
                )}

                <div className="gs-card-badges">
                  <span className="gs-store-tag">{o.lojaNome}</span>
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "0.3rem" }}>
                    {o.desconto > 0 && <span className="gs-badge-red">-{o.desconto}% OFF</span>}
                    {o.menorPreco && <span className="gs-badge-green">Menor preço</span>}
                  </div>
                </div>
              </a>

              <div className="gs-card-body">
                <a
                  href={o.urlAfiliado}
                  target="_blank"
                  rel="sponsored noopener noreferrer"
                  className="gs-card-title"
                >
                  {o.titulo}
                </a>

                <div className="gs-card-prices gs-tabular">
                  <span className="gs-price-now">
                    {o.preco > 0 ? o.precoFormatado : "Ver preço"}
                  </span>
                  {o.precoAntigoFormatado && (
                    <span className="gs-price-old">{o.precoAntigoFormatado}</span>
                  )}
                </div>

                {o.cupom && (
                  <div className="gs-coupon-box">
                    <span>
                      Cupom: <strong>{o.cupom}</strong>
                    </span>
                    <button
                      type="button"
                      onClick={() => copiarCupom(o.id, o.cupom)}
                      className="gs-coupon-btn"
                      aria-label={`Copiar cupom ${o.cupom}`}
                    >
                      {cupomCopiado === o.id ? (
                        <>
                          <Check size={12} /> Copiado
                        </>
                      ) : (
                        <>
                          <Copy size={12} /> Copiar
                        </>
                      )}
                    </button>
                  </div>
                )}

                <a
                  href={o.urlAfiliado}
                  target="_blank"
                  rel="sponsored noopener noreferrer"
                  className="gs-card-cta"
                >
                  Pegar oferta <ExternalLink size={14} />
                </a>
              </div>
            </article>
            ))}
          </div>

          {totalPaginas > 1 && (
            <nav className="gs-pagination" aria-label="Paginação de ofertas">
              <button
                type="button"
                className="gs-page-btn"
                disabled={paginaAtual <= 1}
                onClick={() => mudarPagina(paginaAtual - 1)}
              >
                Anterior
              </button>

              {Array.from({ length: totalPaginas }, (_, i) => i + 1).map((num) => (
                <button
                  key={num}
                  type="button"
                  className="gs-page-btn"
                  aria-current={num === paginaAtual ? "page" : undefined}
                  onClick={() => mudarPagina(num)}
                >
                  {num}
                </button>
              ))}

              <button
                type="button"
                className="gs-page-btn"
                disabled={paginaAtual >= totalPaginas}
                onClick={() => mudarPagina(paginaAtual + 1)}
              >
                Próxima
              </button>
            </nav>
          )}
        </>
      )}
    </section>
  );
}
