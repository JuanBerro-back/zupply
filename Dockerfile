# Stage 1: Build Frontend
FROM node:20-alpine AS client-builder
WORKDIR /app/client
COPY client/package*.json ./
RUN npm install
COPY client/ ./
RUN npm run build

# Stage 2: Build Backend
FROM node:20-alpine AS server-builder
WORKDIR /app/server
COPY server/package*.json ./
RUN npm install
COPY server/ ./
RUN npm run build

# Stage 3: Production Runner
FROM node:20-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000

COPY server/package*.json ./
RUN npm install --only=production

# Copy backend compiled code
COPY --from=server-builder /app/server/dist ./dist
# Copy frontend build to public folder served by Express
COPY --from=client-builder /app/client/dist ./public

EXPOSE 3000

CMD ["node", "dist/index.js"]
