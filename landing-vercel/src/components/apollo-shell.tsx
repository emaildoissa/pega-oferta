"use client";

import { useEffect, useState } from "react";
import { Menu, Moon, Sun, X } from "lucide-react";

export function ApolloHeader({ nome, totalOfertas }: { nome: string; totalOfertas: number }) {
  const [scrolled, setScrolled] = useState(false);
  const [dark, setDark] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setDark(document.documentElement.classList.contains("dark"));
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  function toggleTheme() {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem("ap-theme", next ? "dark" : "light");
    } catch {
      /* ignore */
    }
  }

  return (
    <>
      <header className={`ap-header ${scrolled || menuOpen ? "is-scrolled" : ""}`}>
        <div style={{ display: "flex", alignItems: "center" }}>
          <button
            type="button"
            className="ap-mobile-only"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label={menuOpen ? "Fechar menu" : "Abrir menu"}
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>

          <nav aria-label="Navegação principal" className="ap-nav-desktop">
            <a href="#ofertas" className="ap-nav-link">
              Ofertas
            </a>
            <a href="#destaque" className="ap-nav-link">
              Destaque
            </a>
            <a href="#transparencia" className="ap-nav-link">
              Transparência
            </a>
          </nav>
        </div>

        <a href="#topo" className="ap-wordmark">
          {nome}
        </a>

        <div style={{ display: "flex", alignItems: "center", justifyContent: "flex-end", gap: "1.5rem" }}>
          <nav aria-label="Atalhos" className="ap-nav-desktop ap-nav-right">
            <a href="#alertas" className="ap-nav-link">
              Alertas
            </a>
            <a href="#ofertas" className="ap-nav-link">
              Radar ({totalOfertas})
            </a>
          </nav>

          <button
            type="button"
            onClick={toggleTheme}
            className="ap-icon-btn"
            aria-label={dark ? "Mudar para tema claro" : "Mudar para tema escuro"}
          >
            {dark ? <Sun size={13} /> : <Moon size={13} />}
          </button>
        </div>
      </header>

      {menuOpen && (
        <nav className="ap-mobile-menu" aria-label="Menu mobile">
          <a href="#ofertas" onClick={() => setMenuOpen(false)}>
            Ofertas ({totalOfertas})
          </a>
          <a href="#destaque" onClick={() => setMenuOpen(false)}>
            Destaque do dia
          </a>
          <a href="#alertas" onClick={() => setMenuOpen(false)}>
            Alertas de queda
          </a>
          <a href="#transparencia" onClick={() => setMenuOpen(false)}>
            Transparência
          </a>
        </nav>
      )}
    </>
  );
}

export function EarlyAccessForm() {
  const [email, setEmail] = useState("");
  const [enviado, setEnviado] = useState(false);

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    setEnviado(true);
    setEmail("");
  }

  if (enviado) {
    return (
      <p style={{ marginBlockStart: "1.5rem", fontSize: "14px", color: "rgba(255,255,255,0.9)" }}>
        Obrigado. Você está na lista de alertas.
      </p>
    );
  }

  return (
    <form onSubmit={onSubmit} className="ap-early-form">
      <label htmlFor="ap-email" className="ap-sr-only">
        Seu e-mail
      </label>
      <input
        id="ap-email"
        type="email"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="Seu e-mail"
        className="ap-pill-input"
      />
      <button type="submit" className="ap-pill-btn">
        Entrar
      </button>
    </form>
  );
}
