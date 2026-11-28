# ===== Стадия сборки =====
FROM node:22-alpine AS build

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN npm run build

# ===== Стадия запуска =====
FROM nginx:alpine AS runtime

# Адрес бэкенда для прокси: переопределяется при сборке/запуске
ARG BACKEND_URL=http://backend:3002
ENV BACKEND_URL=${BACKEND_URL}

# envsubst в nginx:alpine подставляет переменные в шаблоны из /etc/nginx/templates.
# Фильтр ограничивает подстановку ТОЛЬКО BACKEND_URL, иначе nginx-переменные
# ($host, $uri, $remote_addr) превратились бы в пустые строки.
ENV NGINX_ENVSUBST_FILTER=^BACKEND_URL$

COPY nginx.conf.template /etc/nginx/templates/default.conf.template
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]