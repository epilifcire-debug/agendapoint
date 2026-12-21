# Agenda Point do Ingresso — imagem de produção (Shard Cloud / qualquer Docker)
FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY . .
# Variável pública (VITE_*) entra no bundle do navegador no build.
ARG VITE_GOOGLE_ENABLED=false
ENV VITE_GOOGLE_ENABLED=$VITE_GOOGLE_ENABLED
RUN npm run build

FROM node:22-alpine AS run
WORKDIR /app
ENV NODE_ENV=production PORT=80 HOST=0.0.0.0
COPY --from=build /app/.output ./.output
EXPOSE 80
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s CMD wget -qO- http://127.0.0.1:${PORT}/api/saude >/dev/null || exit 1
CMD ["node", ".output/server/index.mjs"]
