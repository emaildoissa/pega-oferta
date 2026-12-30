"use client";

import { Fragment, useEffect, useMemo, useState } from "react";
import {
  Check,
  Copy,
  ExternalLink,
  Film,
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
import {
  extrairEpisodioDeBusca,
  normalizarTextoBusca,
  type ReelVitrineItem,
} from "@/lib/reels";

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

interface OfertaCatalogo extends OfertaPublica {
  reelCodigo?: string;
  reelEpisode?: number;
  reelDataCurta?: string;
  reelUrl?: string;
  reelTituloEditorial?: string;
  origemHistoricoReel?: boolean;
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

function limparParametroQNaUrl() {
  if (typeof window === "undefined") return;
  try {
    const url = new URL(window.location.href);
    let alterou = false;
    if (url.searchParams.has("q")) {
      url.searchParams.delete("q");
      alterou = true;
    }
    if (/^#r0*\d+$/i.test(url.hash)) {
      url.hash = "";
      alterou = true;
    }
    if (alterou) {
      const destino = `${url.pathname}${url.search}${url.hash}`;
      window.history.replaceState(null, "", destino);
    }
  } catch {
    /* ignore */
  }
}

interface Props {
  ofertas: OfertaPublica[];
  categorias: CategoriaPublica[];
  lojas: Array<{ id: string; nome: string; total: number }>;
  reels?: ReelVitrineItem[];
  buscaInicial?: string;
}

export function VitrineCatalogo({
  ofertas,
  categorias,
  lojas,
  reels = [],
  buscaInicial = "",
}: Props) {
  const [busca, setBusca] = useState(buscaInicial);
  const [categoria, setCategoria] = useState("todas");
  const [loja, setLoja] = useState("todas");
  const [soComCupom, setSoComCupom] = useState(false);
  const [soDesconto30, setSoDesconto30] = useState(false);
  const [soMenorPreco, setSoMenorPreco] = useState(false);
  const [ordem, setOrdem] = useState<Ordenacao>("destaques");
  const [pagina, setPagina] = useState(1);
  const [cupomCopiado, setCupomCopiado] = useState<string | null>(null);
  const [mostrarAtalhoMobile, setMostrarAtalhoMobile] = useState(true);

  useEffect(() => {
    const inicialLimpa = buscaInicial.trim();
    if (inicialLimpa) {
      setBusca(inicialLimpa);
      setPagina(1);
      document.getElementById("ofertas")?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }

    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const qUrl = (params.get("q") || "").trim();
      const hash = window.location.hash.trim();
      const hashCodigoReel = /^#r0*\d+$/i.test(hash) ? hash : "";
      const termoDetectado = qUrl || hashCodigoReel;

      if (termoDetectado) {
        setBusca(termoDetectado);
        setPagina(1);
        document.getElementById("ofertas")?.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }
  }, [buscaInicial]);

  const { ofertasVivasEnriquecidas, reelsHistoricos } = useMemo(() => {
    const reelsPorOferta = new Map<string, ReelVitrineItem>();
    for (const r of reels) {
      reelsPorOferta.set(r.ofertaId, r);
    }

    const idsVivos = new Set<string>();
    const vivas: OfertaCatalogo[] = ofertas.map((o) => {
      idsVivos.add(o.id);
      const reel = reelsPorOferta.get(o.id);
      if (!reel) return o;
      return {
        ...o,
        urlAfiliado: reel.urlOferta || o.urlAfiliado,
        imagemUrl: o.imagemUrl || reel.imagemUrl,
        reelCodigo: reel.codigo,
        reelEpisode: reel.episode,
        reelDataCurta: reel.dataCurta,
        reelUrl: reel.reelUrl,
        reelTituloEditorial: reel.titulo,
      };
    });

    const historicos: OfertaCatalogo[] = reels
      .filter((r) => !idsVivos.has(r.ofertaId))
      .map((r) => ({
        id: r.ofertaId,
        titulo: r.titulo,
        loja: r.loja,
        lojaNome: r.lojaNome,
        preco: r.preco,
        precoFormatado: r.precoFormatado,
        precoAntigoFormatado: r.precoAntigoFormatado,
        desconto: r.desconto,
        cupom: r.cupom,
        imagemUrl: r.imagemUrl,
        urlAfiliado: r.urlOferta,
        nichos: r.nichos,
        nota: r.nota,
        menorPreco: r.menorPreco,
        criadoEm: r.criadoEm,
        reelCodigo: r.codigo,
        reelEpisode: r.episode,
        reelDataCurta: r.dataCurta,
        reelUrl: r.reelUrl,
        reelTituloEditorial: r.titulo,
        origemHistoricoReel: true,
      }));

    return {
      ofertasVivasEnriquecidas: vivas,
      reelsHistoricos: historicos,
    };
  }, [ofertas, reels]);

  const temFiltroAtivo =
    busca.trim().length > 0 ||
    categoria !== "todas" ||
    loja !== "todas" ||
    soComCupom ||
    soDesconto30 ||
    soMenorPreco;

  const contagemComCupom = useMemo(
    () => ofertasVivasEnriquecidas.filter((o) => Boolean(o.cupom && o.cupom.trim())).length,
    [ofertasVivasEnriquecidas]
  );

  const contagemDesconto30 = useMemo(
    () => ofertasVivasEnriquecidas.filter((o) => (o.desconto || 0) >= 30).length,
    [ofertasVivasEnriquecidas]
  );

  const contagemMenorPreco = useMemo(
    () => ofertasVivasEnriquecidas.filter((o) => o.menorPreco).length,
    [ofertasVivasEnriquecidas]
  );

  const filtradas = useMemo(() => {
    const termoBruto = busca.trim();
    const temBuscaTexto = termoBruto.length > 0;
    const episodioBuscado = extrairEpisodioDeBusca(termoBruto);
    const buscaPrefixoReel = /^#r$/i.test(termoBruto);
    const termoNorm = normalizarTextoBusca(termoBruto);
    const palavrasBusca = termoNorm ? termoNorm.split(" ").filter(Boolean) : [];

    // Ao pesquisar (por código #RXX ou texto), inclui também o catálogo dos Reels (> 24h)
    const base: OfertaCatalogo[] = temBuscaTexto
      ? [...ofertasVivasEnriquecidas, ...reelsHistoricos]
      : ofertasVivasEnriquecidas;

    const lista = base.filter((o) => {
      const matchDiretoEpisodio =
        episodioBuscado !== null && o.reelEpisode === episodioBuscado;

      if (
        categoria !== "todas" &&
        !o.nichos.includes(categoria) &&
        !(matchDiretoEpisodio && o.origemHistoricoReel)
      ) {
        return false;
      }
      if (loja !== "todas" && o.loja !== loja) return false;
      if (soComCupom && !(o.cupom && o.cupom.trim())) return false;
      if (soDesconto30 && (o.desconto || 0) < 30) return false;
      if (soMenorPreco && !o.menorPreco) return false;

      if (temBuscaTexto) {
        if (buscaPrefixoReel) {
          return Boolean(o.reelCodigo);
        }

        if (episodioBuscado !== null) {
          if (matchDiretoEpisodio) return true;
          const alvoCodigo = normalizarTextoBusca(
            `${o.titulo} ${o.reelTituloEditorial || ""} ${o.cupom} ${o.reelCodigo || ""}`
          );
          return alvoCodigo.includes(termoNorm);
        }

        const codigoSemHash = o.reelCodigo ? o.reelCodigo.replace(/^#+/, "") : "";
        const codigoCurto = o.reelEpisode ? `#r${o.reelEpisode} r${o.reelEpisode}` : "";
        const alvo = normalizarTextoBusca(
          `${o.titulo} ${o.reelTituloEditorial || ""} ${o.lojaNome} ${o.cupom} ${o.reelCodigo || ""} ${codigoSemHash} ${codigoCurto}`
        );
        return palavrasBusca.every((palavra) => alvo.includes(palavra));
      }

      return true;
    });

    const copia = [...lista];
    copia.sort((a, b) => {
      if (episodioBuscado !== null) {
        const aMatch = a.reelEpisode === episodioBuscado ? 1 : 0;
        const bMatch = b.reelEpisode === episodioBuscado ? 1 : 0;
        if (bMatch !== aMatch) return bMatch - aMatch;
      }

      if (ordem === "destaques") {
        return scoreAfiliado(b) - scoreAfiliado(a);
      }
      if (ordem === "desconto") {
        return b.desconto - a.desconto || b.nota - a.nota;
      }
      if (ordem === "menor_preco") {
        return (a.preco || 9e9) - (b.preco || 9e9);
      }
      if (ordem === "nota") {
        return b.nota - a.nota || b.desconto - a.desconto;
      }
      return b.criadoEm > a.criadoEm ? 1 : -1;
    });

    return copia;
  }, [
    ofertasVivasEnriquecidas,
    reelsHistoricos,
    busca,
    categoria,
    loja,
    soComCupom,
    soDesconto30,
    soMenorPreco,
    ordem,
  ]);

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
    limparParametroQNaUrl();
  }

  function limparBusca() {
    setBusca("");
    setPagina(1);
    limparParametroQNaUrl();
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
              Filtre por código do Reel (#R03), cupom, maior queda ou categoria para comparar na hora.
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
                aria-label="Buscar produto, código do Reel (#R03), marca ou cupom"
                value={busca}
                onChange={(e) => {
                  setBusca(e.target.value);
                  setPagina(1);
                }}
                placeholder="Buscar produto, código #R03, fone, TV, cupom..."
                className="gs-input gs-search-input"
              />
              {busca && (
                <button
                  type="button"
                  onClick={limparBusca}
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
              {ofertas.length === 0 && !temFiltroAtivo
                ? "As próximas ofertas chegam em instantes."
                : "Nenhuma oferta combinou com os filtros escolhidos."}
            </p>
            <p className="gs-empty-sub">
              {ofertas.length === 0 && !temFiltroAtivo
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
                {ofertas.length > 0 ? `Ver todas as ${ofertas.length} ofertas` : "Limpar filtros"}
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
                          <div className="gs-card-badges-left">
                            {o.reelCodigo && (
                              <span className="gs-reel-card-tag gs-tabular">
                                <Film size={12} aria-hidden="true" />
                                {o.reelCodigo}
                              </span>
                            )}
                            <span className="gs-store-tag">{o.lojaNome}</span>
                          </div>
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

                        {o.origemHistoricoReel && o.reelDataCurta && (
                          <p className="gs-card-reel-note gs-tabular">
                            Oferta conferida em {o.reelDataCurta} — confira preço e estoque no ML
                          </p>
                        )}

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
