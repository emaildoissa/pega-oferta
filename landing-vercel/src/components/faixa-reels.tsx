"use client";

import { useState } from "react";
import { Check, Copy, ExternalLink, Film, Play } from "lucide-react";
import { calcularEconomia, formatarBRL } from "@/lib/site-config";
import type { ReelVitrineItem } from "@/lib/reels";

interface FaixaReelsProps {
  reels: ReelVitrineItem[];
}

const MAX_REELS_FAIXA = 6;

export function FaixaReels({ reels }: FaixaReelsProps) {
  const [cupomCopiado, setCupomCopiado] = useState<string | null>(null);

  if (!reels || reels.length === 0) {
    return null;
  }

  const visiveis = reels.slice(0, MAX_REELS_FAIXA);

  function copiarCupom(id: string, cupom: string) {
    navigator.clipboard?.writeText(cupom).catch(() => {});
    setCupomCopiado(id);
    setTimeout(() => {
      setCupomCopiado((atual) => (atual === id ? null : atual));
    }, 1800);
  }

  return (
    <section id="reels" className="gs-reels-section gs-wrap" aria-labelledby="titulo-reels">
      <div className="gs-section-head">
        <div>
          <p className="gs-overline">Direto do @garimpo.mercado</p>
          <h2 id="titulo-reels" className="gs-section-title">
            Viu nos Reels<span className="gs-dot">?</span>
          </h2>
          <p className="gs-section-sub">
            Clique direto no produto do vídeo pelo código do episódio, sem caçar link.
          </p>
        </div>
        <span className="gs-count-pill gs-tabular">
          {visiveis.length === 1 ? "1 episódio" : `${visiveis.length} episódios`}
        </span>
      </div>

      <div
        className="gs-reels-grid"
        data-single={visiveis.length === 1 ? "true" : undefined}
        role="list"
      >
        {visiveis.map((item, idx) => {
          const economia = calcularEconomia(item.preco, item.precoAntigoFormatado);
          const isCopied = cupomCopiado === item.ofertaId;

          return (
            <article key={item.ofertaId} className="gs-reel-card" role="listitem">
              <div className="gs-reel-top">
                <div className="gs-reel-id">
                  <span className="gs-reel-code gs-tabular">
                    <Film size={13} aria-hidden="true" />
                    {item.codigo}
                  </span>
                  <span className="gs-reel-date gs-tabular">{item.dataCurta}</span>
                </div>

                <div className="gs-reel-badges">
                  {idx === 0 && <span className="gs-reel-latest">Último vídeo</span>}
                  {item.desconto > 0 && (
                    <span className="gs-badge-off gs-tabular">-{item.desconto}% OFF</span>
                  )}
                </div>
              </div>

              <div className="gs-reel-main">
                <a
                  href={item.urlOferta}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="gs-reel-media"
                >
                  {item.imagemUrl ? (
                    <img
                      src={item.imagemUrl}
                      alt={item.titulo}
                      width={280}
                      height={280}
                      loading={idx < 2 ? "eager" : "lazy"}
                      draggable={false}
                    />
                  ) : (
                    <span className="gs-media-placeholder">{item.lojaNome}</span>
                  )}
                </a>

                <div className="gs-reel-body">
                  <a
                    href={item.urlOferta}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="gs-reel-title"
                  >
                    {item.titulo}
                  </a>

                  <div className="gs-card-price-block gs-tabular">
                    <div className="gs-card-prices">
                      <span className="gs-price-now">{item.precoFormatado}</span>
                      {item.precoAntigoFormatado && (
                        <span className="gs-price-old">{item.precoAntigoFormatado}</span>
                      )}
                    </div>
                    {economia && (
                      <span className="gs-save-pill">
                        Economize {formatarBRL(economia)}
                      </span>
                    )}
                  </div>

                  {item.cupom && (
                    <div className="gs-coupon-box">
                      <span className="gs-coupon-box-label">
                        Cupom <strong>{item.cupom}</strong>
                      </span>
                      <button
                        type="button"
                        onClick={() => copiarCupom(item.ofertaId, item.cupom)}
                        className={`gs-coupon-btn ${isCopied ? "is-copied" : ""}`}
                        aria-label={`Copiar cupom ${item.cupom}`}
                      >
                        {isCopied ? (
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

                  <p className="gs-reel-notice gs-tabular">
                    Oferta conferida em {item.dataCurta} — confira preço e estoque no ML
                  </p>

                  <div className="gs-reel-actions">
                    <a
                      href={item.urlOferta}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="gs-reel-cta"
                    >
                      Pegar oferta no ML
                      <ExternalLink size={14} aria-hidden="true" />
                    </a>

                    {item.reelUrl && (
                      <a
                        href={item.reelUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="gs-reel-video-link"
                        aria-label={`Ver Reel ${item.codigo} no Instagram`}
                      >
                        <Play size={13} aria-hidden="true" />
                        Ver Reel
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
