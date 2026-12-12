# Этап 1: сборка фронтенда (Vite кладёт готовые файлы в dist)
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
# Адреса API относительные: nginx сам перешлёт их бэкенду
ENV VITE_API_URL=/api/afisha
ENV VITE_CDN_URL=/content/afisha
RUN npm run build

# Этап 2: только собранные файлы, без исходников и node_modules.
# При запуске контейнер копирует их в общий volume, откуда их раздаёт nginx.
FROM alpine:3.20 AS production
COPY --from=builder /app/dist /app/dist
CMD ["sh", "-c", "rm -rf /var/www/frontend/* && cp -r /app/dist/. /var/www/frontend/"]
