# Build a partir da raiz do monorepo:
#   docker build -f apps/api/Dockerfile -t beverage-api .
FROM node:22-alpine AS build
WORKDIR /app

# Só os manifests (e o schema, que o postinstall da API usa no `prisma generate`)
# antes do `npm ci`: mudança de código reaproveita a camada das dependências.
# Os `--workspace` deixam de fora web e e2e (Playwright, Vite).
COPY package.json package-lock.json tsconfig.base.json ./
COPY packages/shared/package.json packages/shared/
COPY apps/api/package.json apps/api/
COPY apps/api/prisma apps/api/prisma
RUN npm ci --workspace packages/shared --workspace apps/api

COPY packages/shared packages/shared
COPY apps/api apps/api
RUN npm run build --workspace packages/shared && npm run build --workspace apps/api

# Fica só o que a API usa rodando. `prisma` é dependência de produção: o CMD aplica
# as migrations. `--ignore-scripts` mantém o client já gerado.
RUN npm prune --omit=dev --ignore-scripts --workspace packages/shared --workspace apps/api

FROM node:22-alpine
WORKDIR /app
COPY --from=build /app/package.json ./
COPY --from=build /app/node_modules node_modules
COPY --from=build /app/packages/shared/package.json packages/shared/
COPY --from=build /app/packages/shared/dist packages/shared/dist
COPY --from=build /app/apps/api/package.json apps/api/
COPY --from=build /app/apps/api/prisma apps/api/prisma
COPY --from=build /app/apps/api/dist apps/api/dist

ENV NODE_ENV=production
WORKDIR /app/apps/api
EXPOSE 3000
CMD ["sh", "-c", "npx prisma migrate deploy && node dist/main.js"]
