# Built from the repository root: docker build -f apps/client/Dockerfile .
# (needs the whole monorepo so the "shared" workspace package resolves)

FROM node:22-slim AS builder
WORKDIR /app
ARG VITE_API_URL=http://localhost:4000/api
ENV VITE_API_URL=$VITE_API_URL
COPY . .
RUN npm ci
RUN npm run build --workspace=shared
RUN npm run build --workspace=client

FROM nginx:1.27-alpine AS runtime
COPY apps/client/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /app/apps/client/dist /usr/share/nginx/html
EXPOSE 80
