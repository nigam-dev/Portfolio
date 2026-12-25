# Built from the repository root: docker build -f server/Dockerfile .
# (the server has no workspace deps of its own, but `npm ci` needs the whole
# monorepo's lockfile and package.json files to resolve correctly)

FROM node:22-slim AS builder
WORKDIR /app
COPY . .
RUN npm ci
RUN npm run build --workspace=server
RUN npm prune --omit=dev

FROM node:22-slim AS runtime
WORKDIR /app
ENV NODE_ENV=production
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/server/dist ./server/dist
COPY --from=builder /app/server/package.json ./server/package.json
EXPOSE 4000
CMD ["node", "server/dist/main.js"]
