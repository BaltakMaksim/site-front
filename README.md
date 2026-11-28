# site-front

Фронтенд визитки: React 19 + TypeScript + Vite, SCSS Modules, RxJS.
Бэкенд живёт в отдельном репозитории: https://github.com/BaltakMaksim/site-backend

## Быстрый старт

### Всё вместе в Docker (фронт + бэк)

Нужны обе папки рядом:

```
siteMaxim/
├── frontend/   ← этот репозиторий
└── backend/    ← https://github.com/BaltakMaksim/site-backend
```

```bash
cd frontend
docker compose up -d --build
```

Сайт: http://localhost:8080

| Контейнер | Роль | Порт |
| --- | --- | --- |
| `sitemaxim-frontend` | Nginx: статика + прокси `/api` | `8080:80` |
| `sitemaxim-backend` | Fastify API | только внутри сети |

### Фронт отдельно, бэкенд на сервере

1. Создайте `.env` по образцу `.env.example`:

```bash
cp .env.example .env
```

2. Укажите адрес удалённого бэкенда (без слэша в конце):

```env
BACKEND_URL=https://api.example.com
```

3. Соберите и запустите только фронт:

```bash
docker compose -f docker-compose.remote.yml up -d --build
```

Nginx будет проксировать `/api/*` на указанный сервер. CORS не нужен — запросы идут с того же origin.

### Локальная разработка (Vite, без Docker)

Бэкенд может быть локальным или удалённым:

```bash
cp .env.example .env
```

```env
# локальный бэкенд
VITE_BACKEND_URL=http://127.0.0.1:3002

# или удалённый
# VITE_BACKEND_URL=https://api.example.com
```

```bash
npm install
npm run dev
```

Открыть http://localhost:5173. Vite проксирует `/api/*` на `VITE_BACKEND_URL`.

## Переменные окружения

| Переменная | Где используется | Назначение |
| --- | --- | --- |
| `BACKEND_URL` | Docker (Nginx) | Куда проксировать `/api/*` в собранном образе |
| `VITE_BACKEND_URL` | Vite dev | Куда проксировать `/api/*` при `npm run dev` |

`.env` не коммитится. `.env.example` — шаблон, коммитится.

## Скрипты

```bash
npm run dev       # dev-сервер Vite
npm run build     # проверка типов + production-сборка
npm run preview   # локальный просмотр сборки
npm run typecheck # только проверка типов
```

## Устройство

```
src/
├── api/           # RxJS-клиент и хук подписки
├── components/    # Hero, Skills, Projects, Contact, Ticker
├── images/        # аватар (webp)
├── styles/        # _tokens.scss и global.scss
└── types/         # типы контента
```

Стили — SCSS Modules: токены и миксины в `src/styles/_tokens.scss`, каждый компонент держит свой `*.module.scss`.

## Контент

Тексты, навыки, проекты и ссылки приходят с бэкенда через `GET /api/content` из `backend/data/content.json`. Фронтенд ничего не хардкодит.