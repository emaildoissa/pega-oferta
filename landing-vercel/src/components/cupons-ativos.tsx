"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { formatarBRL, formatarNomeLoja } from "@/lib/site-config";

export interface CupomPublico {
  id: string;
  codigo: string;
  loja: string;
  descricao: string;
  valorMinimo: number;
  validade?: string;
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
            Copie o código em um toque e cole no carrinho da loja oficial.
          </p>
        </div>
        <span className="gs-count-pill gs-tabular">{cupons.length} ativos</span>
      </div>

      <div className="gs-coupons-rail" role="list">
        {cupons.map((c) => {
          const isCopied = copiadoId === c.id;
          return (
            <article key={c.id} className="gs-coupon-ticket" role="listitem">
              <div className="gs-coupon-ticket-top">
                <span className="gs-coupon-store">{formatarNomeLoja(c.loja)}</span>
                {c.valorMinimo > 0 ? (
                  <span className="gs-coupon-meta gs-tabular">
                    Mín. {formatarBRL(c.valorMinimo)}
                  </span>
                ) : (
                  <span className="gs-coupon-meta">Ativo hoje</span>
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

              {c.descricao && (
                <p className="gs-coupon-desc" title={c.descricao}>
                  {c.descricao}
                </p>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}
