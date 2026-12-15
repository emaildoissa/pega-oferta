FROM node:22-alpine AS base
WORKDIR /app

COPY package.json package-lock.json* ./
RUN npm install

COPY . .
RUN npm run build

EXPOSE 3000
ENV NODE_ENV=production
# Sobe o painel em 0.0.0.0:3000 + coletor automatico (padrao 300s, ajustavel via PEGA_COLETOR_SEG).
CMD ["node", "scripts/tudo.mjs", "--producao"]
