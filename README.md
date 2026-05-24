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
