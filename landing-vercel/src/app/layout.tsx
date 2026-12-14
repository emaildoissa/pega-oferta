import type { Metadata, Viewport } from "next";
import "@fontsource-variable/inter-tight";
import "@fontsource-variable/syne";
import "./globals.css";

export const metadata: Metadata = {
  title: "garimpo.mercado — Curadoria de ofertas e quedas de preço",
  description:
    "Radar minimalista de ofertas verificadas, quedas de preço reais e cupons direto das lojas oficiais.",
};

export const viewport: Viewport = {
  themeColor: "#e9ecec",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem("ap-theme");if(t==="dark"||(!t&&window.matchMedia("(prefers-color-scheme: dark)").matches)){document.documentElement.classList.add("dark");}}catch(e){}})();`,
          }}
        />
      </head>
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
