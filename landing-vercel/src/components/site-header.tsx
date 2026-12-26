"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { MessageCircle, Moon, Sun, Ticket } from "lucide-react";
import { WHATSAPP_GROUP_URL } from "@/lib/site-config";

interface SiteHeaderProps {
  nome: string;
  totalOfertas: number;
  totalCupons: number;
}

export function SiteHeader({ nome, totalOfertas, totalCupons }: SiteHeaderProps) {
  const router = useRouter();
  const [dark, setDark] = useState(false);

  useEffect(() => {
    setDark(document.documentElement.classList.contains("dark"));
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") {
        router.refresh();
      }
    }, 60_000);
    return () => clearInterval(timer);
  }, [router]);

  function toggleTheme() {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    document.documentElement.setAttribute("data-tema", next ? "escuro" : "claro");
    try {
      localStorage.setItem("gm-theme", next ? "dark" : "light");
    } catch {
      /* ignore */
    }
  }

  return (
    <header className="gs-header">
      <div className="gs-wrap gs-header-inner">
        <a href="#topo" className="gs-brand">
          <img
            src="/logo-icon.jpg"
            alt={nome}
            width={40}
            height={40}
            className="gs-logo-img"
          />
          <div className="gs-brand-text">
            <span className="gs-brand-name">{nome}</span>
            <span className="gs-brand-tag">Achados &amp; Cupons ML</span>
          </div>
        </a>

        <nav aria-label="Navegação principal" className="gs-nav">
          <a href="#destaque" className="gs-nav-link">
            Achado do dia
          </a>
          {totalCupons > 0 && (
            <a href="#cupons" className="gs-nav-link gs-nav-cupons">
              <Ticket size={14} aria-hidden="true" />
              Cupons ({totalCupons})
            </a>
          )}
          <a href="#ofertas" className="gs-nav-link">
            Ofertas ({totalOfertas})
          </a>
        </nav>

        <div className="gs-header-actions">
          <a
            href={WHATSAPP_GROUP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="gs-wa-header-btn"
            aria-label="Entrar no grupo Garimpo.mercado — Ofertas no WhatsApp"
            title="Entrar no grupo de ofertas no WhatsApp"
          >
            <MessageCircle size={18} aria-hidden="true" />
            <span className="gs-wa-label-desktop">Grupo WhatsApp</span>
            <span className="gs-wa-label-mobile">Grupo</span>
          </a>

          <button
            type="button"
            onClick={toggleTheme}
            className="gs-icon-btn"
            aria-label={dark ? "Mudar para tema claro" : "Mudar para tema escuro"}
            title={dark ? "Tema claro" : "Tema escuro"}
          >
            {dark ? <Sun size={18} aria-hidden="true" /> : <Moon size={18} aria-hidden="true" />}
          </button>
        </div>
      </div>
    </header>
  );
}
