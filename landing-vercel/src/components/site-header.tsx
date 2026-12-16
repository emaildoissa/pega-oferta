"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Moon, Sun } from "lucide-react";

export function SiteHeader({ nome, totalOfertas }: { nome: string; totalOfertas: number }) {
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
    try {
      localStorage.setItem("gm-theme", next ? "dark" : "light");
    } catch {
      /* ignore */
    }
  }

  return (
    <>
      <div className="gs-topbar">
        <strong>Radar ao vivo:</strong> Ofertas e cupons verificados direto do Mercado Livre ·
        Links 100% oficiais
      </div>

      <header className="gs-header">
        <div className="gs-wrap gs-header-inner">
          <a href="#topo" className="gs-brand">
            <img src="/logo-icon.jpg" alt={nome} className="gs-logo-img" />
            <div className="gs-brand-text">
              <span className="gs-brand-name">{nome}</span>
              <span className="gs-brand-tag">Achados &amp; Cupons ML</span>
            </div>
          </a>

          <nav aria-label="Navegação principal" className="gs-nav">
            <a href="#destaque">Achado do dia</a>
            <a href="#ofertas">Todas as ofertas</a>
            <a href="#transparencia">Transparência</a>
          </nav>

          <div className="gs-header-actions">
            <a href="#ofertas" className="gs-live-pill">
              <span className="gs-live-dot" aria-hidden="true" />
              {totalOfertas} ofertas
            </a>
            <button
              type="button"
              onClick={toggleTheme}
              className="gs-icon-btn"
              aria-label={dark ? "Mudar para tema claro" : "Mudar para tema escuro"}
            >
              {dark ? <Sun size={16} /> : <Moon size={16} />}
            </button>
          </div>
        </div>
      </header>
    </>
  );
}
