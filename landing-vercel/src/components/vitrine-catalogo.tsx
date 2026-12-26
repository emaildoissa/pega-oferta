"use client";

import { Fragment, useMemo, useState } from "react";
import {
  Check,
  Copy,
  ExternalLink,
  Flame,
  MessageCircle,
  RotateCcw,
  Search,
  Share2,
  Tag,
  Ticket,
  X,
} from "lucide-react";
import {
  WHATSAPP_GROUP_URL,
  calcularEconomia,
  formatarBRL,
  montarLinkCompartilharWhatsApp,
} from "@/lib/site-config";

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
  const [soComCupom, setSoComCupom] = useState(false);
  const [soDesconto30, setSoDesconto30] = useState(false);
  const [soMenorPreco, setSoMenorPreco] = useState(false);
  const [ordem, setOrdem] = useState<Ordenacao>("destaques");
  const [pagina, setPagina] = useState(1);
  const [cupomCopiado, setCupomCopiado] = useState<string | null>(null);
  const [mostrarAtalhoMobile, setMostrarAtalhoMobile] = useState(true);

  const temFiltroAtivo =
    busca.trim().length > 0 ||
    categoria !== "todas" ||
    loja !== "todas" ||
    soComCupom ||
    soDesconto30 ||
    soMenorPreco;

  const contagemComCupom = useMemo(
    () => ofertas.filter((o) => Boolean(o.cupom && o.cupom.trim())).length,
    [ofertas]
  );

  const contagemDesconto30 = useMemo(
    () => ofertas.filter((o) => (o.desconto || 0) >= 30).length,
    [ofertas]
  );

  const contagemMenorPreco = useMemo(
    () => ofertas.filter((o) => o.menorPreco).length,
    [ofertas]
  );

  const filtradas = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    const lista = ofertas.filter((o) => {
      if (categoria !== "todas" && !o.nichos.includes(categoria)) return false;
      if (loja !== "todas" && o.loja !== loja) return false;
      if (soComCupom && !(o.cupom && o.cupom.trim())) return false;
      if (soDesconto30 && (o.desconto || 0) < 30) return false;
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
  }, [ofertas, busca, categoria, loja, soComCupom, soDesconto30, soMenorPreco, ordem]);

  const totalPaginas = Math.max(1, Math.ceil(filtradas.length / ITENS_POR_PAGINA));
  const paginaAtual = Math.min(pagina, totalPaginas);
  const visiveis = filtradas.slice(
    (paginaAtual - 1) * ITENS_POR_PAGINA,
    paginaAtual * ITENS_POR_PAGINA
  );

  function limparFiltros() {
    setBusca("");
    setCategoria("todas");
    setLoja("todas");
    setSoComCupom(false);
    setSoDesconto30(false);
    setSoMenorPreco(false);
    setPagina(1);
  }

  function mudarPagina(nova: number) {
    setPagina(nova);
    document.getElementById("ofertas")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function copiarCupom(id: string, cupom: string) {
    navigator.clipboard?.writeText(cupom).catch(() => {});
    setCupomCopiado(id);
    setTimeout(() => setCupomCopiado((atual) => (atual === id ? null : atual)), 1800);
  }

  const bannerNoMeioIndice = paginaAtual === 1 && visiveis.length >= 4 ? 3 : -1;

  const bannerGrupoWhatsApp = (
    <aside className="gs-wa-mid-banner" aria-label="Convite para o grupo de ofertas no WhatsApp">
      <div className="gs-wa-mid-content">
        <p className="gs-overline gs-overline-ok">Grupo silencioso · Grátis</p>
        <h3 className="gs-wa-mid-title">
          Receba os achados no WhatsApp antes de esgotar<span className="gs-dot" aria-hidden="true">.</span>
        </h3>
        <p className="gs-wa-mid-desc">
          Só administradores postam. Caem apenas quedas reais de preço e cupons ativos do Mercado
          Livre.
        </p>
      </div>
      <a
        href={WHATSAPP_GROUP_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="gs-wa-mid-cta"
      >
        <MessageCircle size={17} aria-hidden="true" />
        Entrar no grupo WhatsApp
      </a>
    </aside>
  );

  return (
    <>
      <section id="ofertas" className="gs-catalog gs-wrap" aria-labelledby="titulo-ofertas">
        <div className="gs-section-head">
          <div>
            <p className="gs-overline">Radar em tempo real</p>
            <h2 id="titulo-ofertas" className="gs-section-title">
              Ofertas de hoje<span className="gs-dot" aria-hidden="true">.</span>{" "}
              <span className="gs-catalog-count gs-tabular">({filtradas.length})</span>
            </h2>
            <p className="gs-section-sub">
              Filtre por cupom, maior queda ou categoria para comparar o preço na hora.
            </p>
          </div>
          {temFiltroAtivo && (
            <button type="button" onClick={limparFiltros} className="gs-clear-btn">
              <RotateCcw size={14} aria-hidden="true" />
              Limpar filtros
            </button>
          )}
        </div>

        <div className="gs-filter-strip">
          <div className="gs-filter-bar">
            <div className="gs-search-wrap">
              <Search size={16} className="gs-search-icon" aria-hidden="true" />
              <input
                id="gs-busca"
                type="search"
                aria-label="Buscar produto, marca ou cupom"
                value={busca}
                onChange={(e) => {
                  setBusca(e.target.value);
                  setPagina(1);
                }}
                placeholder="Buscar tênis, TV, fone, relógio, cupom..."
                className="gs-input gs-search-input"
              />
              {busca && (
                <button
                  type="button"
                  onClick={() => {
                    setBusca("");
                    setPagina(1);
                  }}
                  className="gs-search-clear"
                  aria-label="Limpar busca"
                >
                  <X size={16} aria-hidden="true" />
                </button>
              )}
            </div>

            {lojas.length > 1 && (
              <>
                <select
                  id="gs-loja"
                  aria-label="Filtrar por loja"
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

            <select
              id="gs-ordem"
              aria-label="Ordenar ofertas"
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
          </div>

          <div className="gs-quick-chips" role="group" aria-label="Filtros rápidos">
            <button
              type="button"
              aria-pressed={soComCupom}
              onClick={() => {
                setSoComCupom((v) => !v);
                setPagina(1);
              }}
              className="gs-quick-chip"
            >
              <Ticket size={14} aria-hidden="true" />
              Com cupom
              {contagemComCupom > 0 && <span className="gs-chip-num gs-tabular">{contagemComCupom}</span>}
            </button>

            <button
              type="button"
              aria-pressed={soDesconto30}
              onClick={() => {
                setSoDesconto30((v) => !v);
                setPagina(1);
              }}
              className="gs-quick-chip"
            >
              <Flame size={14} aria-hidden="true" />
              30%+ OFF
              {contagemDesconto30 > 0 && <span className="gs-chip-num gs-tabular">{contagemDesconto30}</span>}
            </button>

            <button
              type="button"
              aria-pressed={soMenorPreco}
              onClick={() => {
                setSoMenorPreco((v) => !v);
                setPagina(1);
              }}
              className="gs-quick-chip"
            >
              <Tag size={14} aria-hidden="true" />
              Menor preço
              {contagemMenorPreco > 0 && <span className="gs-chip-num gs-tabular">{contagemMenorPreco}</span>}
            </button>
          </div>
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
            <div className="gs-empty-icon" aria-hidden="true">
              <Search size={24} />
            </div>
            <p className="gs-empty-title">
              {ofertas.length === 0
                ? "As próximas ofertas chegam em instantes."
                : "Nenhuma oferta combinou com os filtros escolhidos."}
            </p>
            <p className="gs-empty-sub">
              {ofertas.length === 0
                ? "O radar verifica o Mercado Livre a cada 60 segundos e publica os novos achados aqui."
                : "Limpe a busca ou desative um filtro para voltar à lista completa de hoje."}
            </p>
            {temFiltroAtivo && (
              <button
                type="button"
                onClick={limparFiltros}
                className="gs-clear-btn gs-clear-btn-centered"
              >
                <RotateCcw size={14} aria-hidden="true" />
                Ver todas as {ofertas.length} ofertas
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="gs-grid">
              {visiveis.map((o, idx) => {
                const economia = calcularEconomia(o.preco, o.precoAntigoFormatado);
                const shareHref = montarLinkCompartilharWhatsApp({
                  titulo: o.titulo,
                  precoFormatado: o.preco > 0 ? o.precoFormatado : "",
                  precoAntigoFormatado: o.precoAntigoFormatado,
                  desconto: o.desconto,
                  cupom: o.cupom,
                  urlAfiliado: o.urlAfiliado,
                });

                return (
                  <Fragment key={o.id}>
                    <article className="gs-card">
                      <a
                        href={o.urlAfiliado}
                        target="_blank"
                        rel="sponsored noopener noreferrer"
                        className="gs-card-media"
                      >
                        {o.imagemUrl ? (
                          <img
                            src={o.imagemUrl}
                            alt={o.titulo}
                            width={360}
                            height={270}
                            loading="lazy"
                            draggable={false}
                          />
                        ) : (
                          <span className="gs-media-placeholder">{o.lojaNome}</span>
                        )}

                        <div className="gs-card-badges">
                          <span className="gs-store-tag">{o.lojaNome}</span>
                          <div className="gs-card-badges-right">
                            {o.desconto > 0 && (
                              <span className="gs-badge-off gs-tabular">-{o.desconto}%</span>
                            )}
                            {o.menorPreco && <span className="gs-badge-low">Menor preço</span>}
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

                        <div className="gs-card-price-block gs-tabular">
                          <div className="gs-card-prices">
                            <span className="gs-price-now">
                              {o.preco > 0 ? o.precoFormatado : "Ver preço"}
                            </span>
                            {o.precoAntigoFormatado && (
                              <span className="gs-price-old">{o.precoAntigoFormatado}</span>
                            )}
                          </div>
                          {economia && (
                            <span className="gs-save-pill">
                              Economize {formatarBRL(economia)}
                            </span>
                          )}
                        </div>

                        {o.cupom && (
                          <div className="gs-coupon-box">
                            <span className="gs-coupon-box-label">
                              Cupom <strong>{o.cupom}</strong>
                            </span>
                            <button
                              type="button"
                              onClick={() => copiarCupom(o.id, o.cupom)}
                              className={`gs-coupon-btn ${cupomCopiado === o.id ? "is-copied" : ""}`}
                              aria-label={`Copiar cupom ${o.cupom}`}
                            >
                              {cupomCopiado === o.id ? (
                                <>
                                  <Check size={13} aria-hidden="true" /> Copiado
                                </>
                              ) : (
                                <>
                                  <Copy size={13} aria-hidden="true" /> Copiar
                                </>
                              )}
                            </button>
                          </div>
                        )}

                        <div className="gs-card-actions">
                          <a
                            href={o.urlAfiliado}
                            target="_blank"
                            rel="sponsored noopener noreferrer"
                            className="gs-card-cta"
                          >
                            Pegar oferta <ExternalLink size={14} aria-hidden="true" />
                          </a>
                          <a
                            href={shareHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="gs-card-share"
                            aria-label={`Compartilhar ${o.titulo} no WhatsApp`}
                            title="Compartilhar no WhatsApp"
                          >
                            <Share2 size={16} aria-hidden="true" />
                          </a>
                        </div>
                      </div>
                    </article>

                    {idx === bannerNoMeioIndice && bannerGrupoWhatsApp}
                  </Fragment>
                );
              })}
            </div>

            {bannerNoMeioIndice === -1 && (
              <div className="gs-wa-mid-standalone">{bannerGrupoWhatsApp}</div>
            )}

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
                    className="gs-page-btn gs-tabular"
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

      {mostrarAtalhoMobile && (
        <div className="gs-mobile-wa-bar" role="region" aria-label="Atalho grupo WhatsApp">
          <a
            href={WHATSAPP_GROUP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="gs-mobile-wa-link"
          >
            <MessageCircle size={17} aria-hidden="true" />
            <span>Receber alertas no WhatsApp</span>
          </a>
          <button
            type="button"
            onClick={() => setMostrarAtalhoMobile(false)}
            className="gs-mobile-wa-close"
            aria-label="Fechar atalho do WhatsApp"
          >
            <X size={16} aria-hidden="true" />
          </button>
        </div>
      )}
    </>
  );
}
