# Base Blog

Monorepo проекта BaseBlog на [Turborepo](https://turbo.build/) с npm workspaces.

## Структура

```
apps/
  web/   — Vue 3 + Vite (frontend)
  api/   — NestJS (backend)
```

## Требования

- Node.js `^20.19.0` или `>=22.12.0`
- npm `10.x`
- Docker и Docker Compose (для запуска в контейнерах)

## Установка

```sh
npm install
```

## Команды

Запуск всех приложений в режиме разработки:

```sh
npm run dev
```

- Frontend: http://localhost:5173
- Backend: http://localhost:3000

Запуск в Docker (production-like, одна команда):

```sh
npm run docker:up
```

- Приложение: http://localhost:8080 (порт можно задать через `WEB_PORT`)
- API доступен через nginx по пути `/api`
- SQLite хранится в volume `api-data`
- При первом старте БД заполняется тестовыми данными (`user@example.com` / `password123`)

Остановка:

```sh
npm run docker:down
```

Сборка всех приложений:

```sh
npm run build
```

Линтинг:

```sh
npm run lint
```

Тесты:

```sh
npm run test
```

## Отдельные приложения

### Frontend (`apps/web`)

```sh
npm run dev --workspace=@base-blog/web
npm run build --workspace=@base-blog/web
npm run test --workspace=@base-blog/web
```

### Backend (`apps/api`)

```sh
npm run dev --workspace=@base-blog/api
npm run build --workspace=@base-blog/api
npm run test --workspace=@base-blog/api
```
