# Imagen de producción del front: compila Angular y lo sirve con nginx.
# La usa docker-compose.prod.yml; la configuración de nginx se monta desde infra-prod/nginx.

# Etapa 1: build de producción (ng build) con Node 24
FROM node:24-slim AS build
WORKDIR /app
# Primero solo las dependencias, para reutilizarlas entre builds si no cambió package-lock.json
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY . .
RUN npx ng build

# Etapa 2: nginx liviano solo con los archivos generados
FROM nginx:1.27-alpine
COPY --from=build /app/dist/gaslogix-frontend/browser /usr/share/nginx/html
