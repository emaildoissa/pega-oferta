"use client";

import { useState } from "react";
import { ArrowDown, ArrowUpRight, Check, Copy } from "lucide-react";
import { formatarBRL, formatarNomeLoja } from "@/lib/site-config";

export interface CupomPublico {
  id: string;
  codigo: string;
  loja: string;
  descricao: string;
  valorMinimo: number;
  validade?: string;
  ofertaUrl?: string;
  ofertaTitulo?: string;
  ofertaPreco?: string;
}

interface CuponsAtivosProps {
  cupons: CupomPublico[];
}

export function CuponsAtivos({ cupons }: CuponsAtivosProps) {
  const [copiadoId, setCopiadoId] = useState<string | null>(null);

  if (!cupons || cupons.length === 0) {
    return null;
  }

  function copiarCodigo(cupom: CupomPublico) {
    navigator.clipboard?.writeText(cupom.codigo).catch(() => {});
    setCopiadoId(cupom.id);
    setTimeout(() => {
      setCopiadoId((atual) => (atual === cupom.id ? null : atual));
    }, 1800);
  }

  return (
    <section id="cupons" className="gs-coupons-section gs-wrap" aria-labelledby="titulo-cupons">
      <div className="gs-section-head">
        <div>
          <p className="gs-overline">Cupons verificados</p>
          <h2 id="titulo-cupons" className="gs-section-title">
            Cupons ativos hoje<span className="gs-dot" aria-hidden="true">.</span>
          </h2>
          <p className="gs-section-sub">
            Válidos em itens selecionados e sujeitos às regras da loja oficial. Copie o código e
            aplique no carrinho.
          </p>
        </div>
        <span className="gs-count-pill gs-tabular">{cupons.length} ativos</span>
      </div>

      <div className="gs-coupons-rail" role="list">
        {cupons.map((c) => {
          const isCopied = copiadoId === c.id;
          const descricaoVisivel = c.ofertaTitulo || c.descricao;
          return (
            <article key={c.id} className="gs-coupon-ticket" role="listitem">
              <div className="gs-coupon-ticket-top">
                <span className="gs-coupon-store">{formatarNomeLoja(c.loja)}</span>
                {c.valorMinimo > 0 ? (
                  <span className="gs-coupon-meta gs-tabular">
                    Mín. {formatarBRL(c.valorMinimo)}
                  </span>
                ) : c.ofertaUrl ? (
                  <span className="gs-coupon-meta">Oferta ativa</span>
                ) : (
                  <span className="gs-coupon-meta is-neutral">Itens selecionados</span>
                )}
              </div>

              <div className="gs-coupon-code-row">
                <span className="gs-coupon-code gs-tabular">{c.codigo}</span>
                <button
                  type="button"
                  onClick={() => copiarCodigo(c)}
                  className={`gs-coupon-copy-btn ${isCopied ? "is-copied" : ""}`}
                  aria-label={`Copiar cupom ${c.codigo}`}
                >
                  {isCopied ? (
                    <>
                      <Check size={14} aria-hidden="true" /> Copiado
                    </>
                  ) : (
                    <>
                      <Copy size={14} aria-hidden="true" /> Copiar
                    </>
                  )}
                </button>
              </div>

              {descricaoVisivel && (
                <p className="gs-coupon-desc" title={descricaoVisivel}>
                  {descricaoVisivel}
                </p>
              )}

              <div className="gs-coupon-foot">
                {c.ofertaUrl ? (
                  <a
                    href={c.ofertaUrl}
                    target="_blank"
                    rel="noopener noreferrer sponsored"
                    className="gs-coupon-link is-offer"
                  >
                    <span>
                      Abrir oferta
                      {c.ofertaPreco ? (
                        <strong className="gs-coupon-link-price gs-tabular">
                          {" "}
                          · {c.ofertaPreco}
                        </strong>
                      ) : null}
                    </span>
                    <ArrowUpRight size={15} aria-hidden="true" />
                  </a>
                ) : (
                  <a href="#ofertas" className="gs-coupon-link is-muted">
                    <span>Testar nas ofertas da vitrine</span>
                    <ArrowDown size={15} aria-hidden="true" />
                  </a>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
