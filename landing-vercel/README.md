# Landing Page (Vercel) — garimpo.mercado

Projeto Next.js leve, 100% separado do painel admin do Pega Oferta, pronto para subir na **Vercel**.

## Como funciona
- Esta página consome o JSON público `GET /api/vitrine/publica` do seu Pega Oferta (com cache ISR de 60 segundos).
- Nenhum banco local, nenhum token e nenhuma rota de admin existem aqui.

## Deploy na Vercel
1. Suba esta pasta (`landing-vercel`) para um repositório no GitHub (ou selecione **Root Directory: `landing-vercel`** ao importar na Vercel).
2. Nas variáveis de ambiente da Vercel, adicione:
   ```
   PEGA_API_URL=https://SEU-TUNEL-OU-VPS/api/vitrine/publica
   ```
3. Faça o deploy! A página atualiza as ofertas automaticamente a cada 60 segundos.

> **Dica para testar grátis do seu PC:** rode um Cloudflare Tunnel (`cloudflared tunnel --url http://127.0.0.1:3001`), adicione o domínio `*.trycloudflare.com` em `PEGA_HOSTS_PERMITIDOS` do Pega Oferta e cole `https://seu-tunel.trycloudflare.com/api/vitrine/publica` na variável `PEGA_API_URL` da Vercel.
