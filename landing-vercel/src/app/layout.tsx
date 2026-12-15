import type { Metadata, Viewport } from "next";
import "@fontsource-variable/inter-tight";
import "@fontsource-variable/syne";
import "./globals.css";

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
  (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3001");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "garimpo.mercado — Achados, Ofertas e Cupons do Mercado Livre",
    template: "%s | garimpo.mercado",
  },
  description:
    "Radar diário de ofertas verificadas, quedas de preço reais e cupons atualizados direto do Mercado Livre.",
  keywords: [
    "ofertas mercado livre",
    "cupons mercado livre",
    "achados do dia",
    "promoções",
    "descontos verificados",
    "garimpo mercado",
  ],
  alternates: {
    canonical: "/",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  icons: {
    icon: "/logo-icon.jpg",
    apple: "/logo.png",
  },
  openGraph: {
    type: "website",
    locale: "pt_BR",
    url: "/",
    siteName: "garimpo.mercado",
    title: "garimpo.mercado — Achados, Ofertas e Cupons do Mercado Livre",
    description:
      "Ofertas verificadas, quedas de preço reais e cupons direto do Mercado Livre com atualização contínua.",
    images: [
      {
        url: "/logo.png",
        width: 1024,
        height: 1024,
        alt: "garimpo.mercado — Achados, Ofertas e Cupons",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "garimpo.mercado — Achados, Ofertas e Cupons do Mercado Livre",
    description:
      "Ofertas verificadas, quedas de preço reais e cupons direto do Mercado Livre.",
    images: ["/logo.png"],
  },
};

export const viewport: Viewport = {
  themeColor: "#071e3d",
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
