Como rodar agora

Abra dois terminais na pasta do projeto (pega-oferta):

Terminal 1 — Painel + WhatsApp + Coletor (porta 3000):

powershell
npm run tudo

(ou apenas npm run dev se quiser só o painel web sem o motor de WhatsApp/coletor) Acesse em: http://127.0.0.1:3000

Terminal 2 — Landing Page (porta 3001):

powershell
npm --prefix landing-vercel run dev -- -p 3001

Acesse em: http://127.0.0.1:3001