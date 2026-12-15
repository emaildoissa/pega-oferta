"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Download, Share2, X } from "lucide-react";

interface OfertaCard {
  id: string;
  titulo: string;
  loja: string;
  preco: number;
  preco_antigo: number | null;
  desconto_pct: number | null;
  cupom: string;
  imagem_url?: string | null;
  url_afiliado?: string | null;
}

const NOMES_LOJAS: Record<string, string> = {
  amazon: "AMAZON",
  mercadolivre: "MERCADO LIVRE",
  shopee: "SHOPEE",
  aliexpress: "ALIEXPRESS",
  awin: "AWIN",
  outra: "OFERTA VERIFICADA",
};

function brl(v: number) {
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(v);
}

function quebrarLinhas(
  ctx: CanvasRenderingContext2D,
  texto: string,
  maxWidth: number,
  maxLinhas = 3
): string[] {
  const palavras = texto.split(" ");
  const linhas: string[] = [];
  let atual = "";
  for (const p of palavras) {
    const teste = atual ? `${atual} ${p}` : p;
    if (ctx.measureText(teste).width > maxWidth && atual) {
      linhas.push(atual);
      atual = p;
    } else {
      atual = teste;
    }
  }
  if (atual) linhas.push(atual);
  return linhas.slice(0, maxLinhas);
}

function carregarImagem(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

export function GeradorCardModal({
  oferta,
  arrobaInicial,
  logoInicial,
  onClose,
}: {
  oferta: OfertaCard;
  arrobaInicial: string;
  logoInicial: string;
  onClose: () => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [escuro, setEscuro] = useState(true);
  const [arroba, setArroba] = useState(arrobaInicial || "@garimpo.mercado");
  const [statusCompartilhar, setStatusCompartilhar] = useState<string | null>(null);

  useEffect(() => {
    let cancelado = false;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const W = 1080;
    const H = 1920;
    canvas.width = W;
    canvas.height = H;

    const desenhar = (imgLogo: HTMLImageElement | null, imgProduto: HTMLImageElement | null) => {
      if (cancelado) return;

      // Fundo
      ctx.fillStyle = escuro ? "#0d0f12" : "#f5f6f8";
      ctx.fillRect(0, 0, W, H);

      // Hachura diagonal sutil no topo
      ctx.save();
      ctx.strokeStyle = escuro ? "rgba(255,255,255,0.05)" : "rgba(15,20,25,0.06)";
      ctx.lineWidth = 2;
      for (let i = -H; i < W + H; i += 28) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i - 600, 600);
        ctx.stroke();
      }
      ctx.restore();

      // Card central
      const cardX = 76;
      const cardY = 170;
      const cardW = W - 152;
      const cardH = 1560;

      ctx.fillStyle = escuro ? "#15181d" : "#ffffff";
      ctx.strokeStyle = escuro ? "#262b33" : "#e3e6eb";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(cardX, cardY, cardW, cardH, 48);
      ctx.fill();
      ctx.stroke();

      // Logo + @ no topo do card
      const topY = cardY + 86;
      if (imgLogo) {
        const size = 84;
        ctx.save();
        ctx.beginPath();
        ctx.roundRect(cardX + 64, topY - 42, size, size, 20);
        ctx.clip();
        ctx.drawImage(imgLogo, cardX + 64, topY - 42, size, size);
        ctx.restore();
        ctx.fillStyle = escuro ? "#eceef2" : "#0f1419";
        ctx.font = "700 36px sans-serif";
        ctx.fillText(arroba, cardX + 170, topY + 12);
      } else {
        ctx.fillStyle = escuro ? "#eceef2" : "#0f1419";
        ctx.font = "700 38px sans-serif";
        ctx.fillText(arroba, cardX + 64, topY + 12);
      }

      // Badges da loja e desconto
      const badgeY = cardY + 162;
      const lojaTxt = NOMES_LOJAS[oferta.loja] || "OFERTA";
      ctx.fillStyle = escuro ? "#18203a" : "#edf1fd";
      ctx.beginPath();
      ctx.roundRect(cardX + 64, badgeY, 310, 56, 28);
      ctx.fill();
      ctx.fillStyle = escuro ? "#8ea6ff" : "#3e63dd";
      ctx.font = "700 24px monospace";
      ctx.fillText(lojaTxt, cardX + 96, badgeY + 37);

      if (oferta.desconto_pct) {
        ctx.fillStyle = escuro ? "#13251a" : "#e7f5ec";
        ctx.beginPath();
        ctx.roundRect(cardX + 394, badgeY, 200, 56, 28);
        ctx.fill();
        ctx.fillStyle = escuro ? "#4ade80" : "#15803d";
        ctx.font = "700 26px monospace";
        ctx.fillText(`-${oferta.desconto_pct}% OFF`, cardX + 422, badgeY + 37);
      }

      // Foto do produto (quando disponivel)
      let cursorY = badgeY + 94;
      if (imgProduto) {
        const boxX = cardX + 64;
        const boxY = cursorY;
        const boxW = cardW - 128;
        const boxH = 460;

        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.roundRect(boxX, boxY, boxW, boxH, 32);
        ctx.fill();

        const pad = 32;
        const availW = boxW - pad * 2;
        const availH = boxH - pad * 2;
        const ratio = Math.min(availW / imgProduto.width, availH / imgProduto.height);
        const drawW = imgProduto.width * ratio;
        const drawH = imgProduto.height * ratio;
        const drawX = boxX + (boxW - drawW) / 2;
        const drawY = boxY + (boxH - drawH) / 2;
        ctx.drawImage(imgProduto, drawX, drawY, drawW, drawH);

        cursorY = boxY + boxH + 74;
      } else {
        cursorY += 60;
      }

      // Titulo do produto
      ctx.fillStyle = escuro ? "#eceef2" : "#0f1419";
      ctx.font = "700 48px sans-serif";
      const linhas = quebrarLinhas(ctx, oferta.titulo, cardW - 128, imgProduto ? 3 : 4);
      linhas.forEach((l, idx) => {
        ctx.fillText(l, cardX + 64, cursorY + idx * 64);
      });

      // Preco antigo riscado
      const precoBaseY = cursorY + linhas.length * 64 + 46;
      if (oferta.preco_antigo && oferta.preco_antigo > oferta.preco) {
        const antigoTxt = `De ${brl(oferta.preco_antigo)}`;
        ctx.fillStyle = escuro ? "#858c98" : "#6b7280";
        ctx.font = "500 38px monospace";
        ctx.fillText(antigoTxt, cardX + 64, precoBaseY);
        const wAntigo = ctx.measureText(antigoTxt).width;
        ctx.strokeStyle = escuro ? "#858c98" : "#6b7280";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(cardX + 64, precoBaseY - 12);
        ctx.lineTo(cardX + 64 + wAntigo, precoBaseY - 12);
        ctx.stroke();
      }

      // Preco novo gigante
      ctx.fillStyle = escuro ? "#4ade80" : "#15803d";
      ctx.font = "800 112px sans-serif";
      ctx.fillText(oferta.preco > 0 ? brl(oferta.preco) : "VER PRECO", cardX + 64, precoBaseY + 124);

      // Cupom em destaque
      if (oferta.cupom) {
        const cupomY = precoBaseY + 168;
        ctx.fillStyle = escuro ? "#1b1f25" : "#eef0f3";
        ctx.strokeStyle = escuro ? "#363c46" : "#cdd2da";
        ctx.lineWidth = 3;
        ctx.setLineDash([12, 10]);
        ctx.beginPath();
        ctx.roundRect(cardX + 64, cupomY, cardW - 128, 114, 24);
        ctx.fill();
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = escuro ? "#858c98" : "#6b7280";
        ctx.font = "600 22px monospace";
        ctx.fillText("USE O CUPOM", cardX + 100, cupomY + 42);

        ctx.fillStyle = escuro ? "#eceef2" : "#0f1419";
        ctx.font = "700 44px monospace";
        ctx.fillText(oferta.cupom, cardX + 100, cupomY + 92);
      }

      // CTA rodape do card
      ctx.fillStyle = escuro ? "#eceef2" : "#1b1f26";
      ctx.beginPath();
      ctx.roundRect(cardX + 64, cardY + cardH - 148, cardW - 128, 92, 22);
      ctx.fill();
      ctx.fillStyle = escuro ? "#0d0f12" : "#ffffff";
      ctx.font = "700 32px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("TOQUE NO LINK ABAIXO", W / 2, cardY + cardH - 90);
      ctx.textAlign = "left";

      // Rodape fora do card
      ctx.fillStyle = escuro ? "#858c98" : "#6b7280";
      ctx.font = "500 26px monospace";
      ctx.textAlign = "center";
      ctx.fillText(`Oferta verificada · ${arroba}`, W / 2, H - 96);
      ctx.textAlign = "left";
    };

    const promLogo = logoInicial ? carregarImagem(logoInicial) : Promise.resolve(null);
    const promProd = oferta.imagem_url
      ? carregarImagem(`/api/imagem-proxy?url=${encodeURIComponent(oferta.imagem_url)}`)
      : Promise.resolve(null);

    Promise.all([promLogo, promProd]).then(([imgLogo, imgProd]) => {
      desenhar(imgLogo, imgProd);
    });

    return () => {
      cancelado = true;
    };
  }, [oferta, escuro, arroba, logoInicial]);

  function baixarPng() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement("a");
    link.download = `story-${oferta.id}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  }

  async function compartilharStory() {
    const canvas = canvasRef.current;
    if (!canvas) return;

    if (oferta.url_afiliado) {
      await navigator.clipboard?.writeText(oferta.url_afiliado).catch(() => {});
    }

    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
    if (blob && typeof navigator !== "undefined" && navigator.share) {
      const file = new File([blob], `story-${oferta.id}.png`, { type: "image/png" });
      try {
        if (navigator.canShare?.({ files: [file] })) {
          await navigator.share({
            files: [file],
            title: oferta.titulo,
            text: oferta.url_afiliado ? `Link: ${oferta.url_afiliado}` : oferta.titulo,
          });
          setStatusCompartilhar("Link copiado!");
          setTimeout(() => setStatusCompartilhar(null), 2500);
          return;
        }
      } catch {
        /* usuario cancelou ou navegador nao suporta share com arquivo */
      }
    }

    baixarPng();
    setStatusCompartilhar(oferta.url_afiliado ? "PNG baixado + link copiado!" : "PNG baixado!");
    setTimeout(() => setStatusCompartilhar(null), 3000);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4" onClick={onClose}>
      <div
        className="caixa hachura grid w-full max-w-3xl grid-cols-1 gap-6 p-6 md:grid-cols-12"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-center md:col-span-6">
          <canvas
            ref={canvasRef}
            className="max-h-[460px] w-auto rounded-[16px] border border-linha shadow-[var(--sombra-alta)]"
          />
        </div>

        <div className="flex flex-col justify-between md:col-span-6">
          <div>
            <div className="flex items-center justify-between">
              <p className="sobrelinha">CARD 9:16 · STORIES & STATUS</p>
              <button
                type="button"
                onClick={onClose}
                className="grid h-8 w-8 place-items-center rounded-lg border border-linha text-tinta-3 hover:text-tinta"
                aria-label="Fechar"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <h2 className="mt-2 font-display text-2xl font-bold text-tinta">
              Criativo pronto com foto do produto.
            </h2>
            <p className="mt-1 text-sm text-tinta-2">
              Exporta em 1080×1920px com foto, preço, cupom e seu @. Ao compartilhar, o link de
              afiliado já vai copiado para o sticker.
            </p>

            <div className="mt-5 space-y-4">
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-tinta-3">
                  Seu @ no card
                </label>
                <input
                  type="text"
                  value={arroba}
                  onChange={(e) => setArroba(e.target.value)}
                  className="campo font-mono text-sm"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-tinta-3">
                  Tema do card
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setEscuro(true)}
                    className={`h-10 rounded-[10px] border text-xs font-semibold ${
                      escuro
                        ? "border-acao bg-acao text-acao-texto"
                        : "border-linha bg-superficie text-tinta-2"
                    }`}
                  >
                    Escuro
                  </button>
                  <button
                    type="button"
                    onClick={() => setEscuro(false)}
                    className={`h-10 rounded-[10px] border text-xs font-semibold ${
                      !escuro
                        ? "border-acao bg-acao text-acao-texto"
                        : "border-linha bg-superficie text-tinta-2"
                    }`}
                  >
                    Claro
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 space-y-2.5">
            <button
              type="button"
              onClick={compartilharStory}
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-[10px] bg-acao px-4 text-sm font-semibold text-acao-texto hover:bg-acao-forte"
            >
              {statusCompartilhar ? (
                <>
                  <Check className="h-4 w-4" />
                  <span>{statusCompartilhar}</span>
                </>
              ) : (
                <>
                  <Share2 className="h-4 w-4" />
                  <span>Compartilhar Story (copia link)</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={baixarPng}
              className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-[10px] border border-linha bg-superficie px-4 text-xs font-semibold text-tinta hover:border-linha-forte"
            >
              <Download className="h-4 w-4" />
              <span>Apenas baixar PNG (1080×1920)</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
