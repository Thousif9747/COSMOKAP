FROM node:22-bookworm-slim AS web
WORKDIR /build
COPY frontend/package*.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

FROM node:22-bookworm-slim AS server
RUN apt-get update && apt-get install -y --no-install-recommends ca-certificates openssl && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY backend/package*.json ./
RUN npm ci
COPY backend/prisma ./prisma
RUN npm run supabase:generate
COPY backend/src ./src
COPY --from=web /build/dist ./public
ENV NODE_ENV=production FRONTEND_DIST=/app/public PORT=4000
EXPOSE 4000
USER node
CMD ["npm", "start"]
