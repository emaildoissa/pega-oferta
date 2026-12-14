import type { Metadata } from "next";
import "@fontsource-variable/syne";
import "@fontsource-variable/inter-tight";
import "./globals.css";

export const metadata: Metadata = {
  title: "garimpo.mercado — Radar de ofertas e quedas de preço",
  description:
    "Quedas de preço, descontos reais e cupons verificados direto das lojas oficiais, atualizados automaticamente.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
