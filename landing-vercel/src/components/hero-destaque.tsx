"use client";

import { useState } from "react";
import {
  Check,
  Copy,
  ExternalLink,
  MessageCircle,
  Share2,
  Ticket,
} from "lucide-react";
import {
  WHATSAPP_GROUP_URL,
  calcularEconomia,
  formatarBRL,
  montarLinkCompartilharWhatsApp,
} from "@/lib/site-config";
import type { OfertaPublica } from "@/components/vitrine-catalogo";

interface HeroDestaqueProps {
  destaque: OfertaPublica;
  totalOfertas: number;
  maiorDesconto: number;
  totalCupons: number;
}

export function HeroDestaque({
  destaque,
  totalOfertas,
  maiorDesconto,
  totalCupons,
}: HeroDestaqueProps) {
  const [copiado, setCopiado] = useState(false);

  const economia = calcularEconomia(destaque.preco, destaque.precoAntigoFormatado);
  const shareUrl = montarLinkCompartilharWhatsApp({
    titulo: destaque.titulo,
    precoFormatado: destaque.precoFormatado,
    precoAntigoFormatado: destaque.precoAntigoFormatado,
    desconto: destaque.desconto,
    cupom: destaque.cupom,
    urlAfiliado: destaque.urlAfiliado,
  });

  function copiarCupomHero() {
    if (!destaque.cupom) return;
    navigator.clipboard?.writeText(destaque.cupom).catch(() => {});
    setCopiado(true);
    setTimeout(() => setCopiado(false), 1800);
  }

  return (
    <section id="destaque" className="gs-hero-section gs-wrap" aria-labelledby="hero-title">
      <article className="gs-hero-poster">
        <div className="gs-hero-content">
          <div className="gs-hero-top">
            <span className="gs-hero-overline">Achado do dia · {destaque.lojaNome}</span>
            <div className="gs-hero-badges">
              {destaque.desconto > 0 && (
                <span className="gs-hero-badge-off gs-tabular">-{destaque.desconto}% OFF</span>
              )}
              {destaque.menorPreco && (
                <span className="gs-hero-badge-low">Menor preço</span>
              )}
            </div>
          </div>

          <h1 id="hero-title" className="gs-hero-title">
            {destaque.titulo}
          </h1>

          <p className="gs-hero-sub">
            {economia
              ? `Link oficial no ${destaque.lojaNome} com queda real de ${formatarBRL(economia)}.`
              : `Oferta verificada com link oficial no ${destaque.lojaNome}.`}
          </p>

          <div className="gs-hero-price-row gs-tabular">
            <span className="gs-hero-price-now">{destaque.precoFormatado}</span>
            {destaque.precoAntigoFormatado && (
              <span className="gs-hero-price-old">{destaque.precoAntigoFormatado}</span>
            )}
            {economia && (
              <span className="gs-hero-savings">Economize {formatarBRL(economia)}</span>
            )}
          </div>

          {destaque.cupom && (
            <div className="gs-hero-coupon">
              <div className="gs-hero-coupon-info">
                <Ticket size={16} aria-hidden="true" />
                <span>
                  Cupom ativo: <strong>{destaque.cupom}</strong>
                </span>
              </div>
              <button
                type="button"
                onClick={copiarCupomHero}
                className="gs-hero-coupon-btn"
                aria-label={`Copiar cupom ${destaque.cupom}`}
              >
                {copiado ? (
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
          )}

          <div className="gs-hero-actions">
            <a
              href={destaque.urlAfiliado}
              target="_blank"
              rel="sponsored noopener noreferrer"
              className="gs-btn-primary"
            >
              Pegar oferta no {destaque.lojaNome}
              <ExternalLink size={16} aria-hidden="true" />
            </a>

            <a
              href={WHATSAPP_GROUP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="gs-btn-hero-wa"
            >
              <MessageCircle size={16} aria-hidden="true" />
              Receber no WhatsApp
            </a>

            <a
              href={shareUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="gs-hero-share-btn"
              aria-label="Compartilhar achado do dia no WhatsApp"
              title="Compartilhar no WhatsApp"
            >
              <Share2 size={17} aria-hidden="true" />
            </a>
          </div>
        </div>

        <a
          href={destaque.urlAfiliado}
          target="_blank"
          rel="sponsored noopener noreferrer"
          className="gs-hero-media"
        >
          {destaque.imagemUrl ? (
            <img
              src={destaque.imagemUrl}
              alt={destaque.titulo}
              width={480}
              height={360}
              draggable={false}
            />
          ) : (
            <span className="gs-media-placeholder">{destaque.lojaNome}</span>
          )}
        </a>
      </article>

      <div className="gs-frieze" aria-label="Números do radar hoje">
        <div className="gs-frieze-cell">
          <strong className="gs-frieze-num gs-tabular">{totalOfertas}</strong>
          <span className="gs-frieze-label">Ofertas ativas</span>
        </div>

        <div className="gs-frieze-cell">
          <strong className="gs-frieze-num gs-tabular">
            {maiorDesconto > 0 ? `${maiorDesconto}%` : "—"}
          </strong>
          <span className="gs-frieze-label">Maior desconto</span>
        </div>

        <div className="gs-frieze-cell">
          <strong className="gs-frieze-num gs-tabular">{totalCupons}</strong>
          <span className="gs-frieze-label">Cupons ativos</span>
        </div>

        <div className="gs-frieze-cell">
          <strong className="gs-frieze-num gs-frieze-live gs-tabular">
            <span className="gs-live-dot" aria-hidden="true" />
            60s
          </strong>
          <span className="gs-frieze-label">Radar ao vivo</span>
        </div>
      </div>
    </section>
  );
}
