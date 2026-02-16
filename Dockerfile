# Stage 1: Build client
FROM node:20-alpine AS client-build
WORKDIR /app/client
COPY client/package*.json ./
RUN npm ci
COPY client/ ./
RUN npm run build

# Stage 2: Production server
FROM node:20-alpine
WORKDIR /app

COPY server/package*.json ./
RUN npm ci --only=production
COPY server/ ./

# Copy built client into server's public directory
COPY --from=client-build /app/client/dist ./public

EXPOSE 5000

RUN addgroup -g 1001 appgroup && adduser -u 1001 -G appgroup -s /bin/sh -D appuser
USER appuser

CMD ["node", "src/app.js"]
