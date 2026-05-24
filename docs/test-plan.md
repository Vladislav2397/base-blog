# План тестов BaseBlog

Документ описывает, **что** и **где** тестировать. Приоритет: P0 (критично для MVP) → P1 (важно) → P2 (желательно).

## Текущее состояние

| Область  | Файлы                                                                                                 | Тестов | Покрытие                         |
| -------- | ----------------------------------------------------------------------------------------------------- | ------ | -------------------------------- |
| API unit | `app.controller.spec.ts`, `articles.service.spec.ts`, `auth.service.spec.ts`                          | 18     | health + сервисы                 |
| API e2e  | `test/app.e2e-spec.ts`                                                                                | 15     | happy path + негативные сценарии |
| Web unit | `App.spec.ts`, `AuthForm.spec.ts`, `validate-login.spec.ts`, `guards.spec.ts`, `articles-api.spec.ts` | 13     | auth, router, API-слой           |

---

## P0 — Критично для MVP

### 1. API e2e: негативные сценарии и auth/me

**Файл:** `apps/api/test/app.e2e-spec.ts` (расширить) или `apps/api/test/articles.e2e-spec.ts`, `auth.e2e-spec.ts`

| #   | Сценарий                     | Запрос                                  | Ожидание                          |
| --- | ---------------------------- | --------------------------------------- | --------------------------------- |
| 1   | Логин с неверным паролем     | `POST /api/auth/login`                  | `401`                             |
| 2   | Лайк без токена              | `POST /api/articles/1/like`             | `401`                             |
| 3   | Лайкнутые без токена         | `GET /api/articles/liked`               | `401`                             |
| 4   | Статья не найдена            | `GET /api/articles/missing`             | `404`                             |
| 5   | Регистрация дубликата email  | `POST /api/auth/register` (seed email)  | `409`                             |
| 6   | Профиль по токену            | `GET /api/auth/me` + Bearer             | `200`, тело `UserDto`             |
| 7   | Профиль с невалидным токеном | `GET /api/auth/me`                      | `401`                             |
| 8   | Повторный лайк               | два `POST .../like` одним пользователем | `likesCount` не растёт второй раз |

**Подготовка:** `DATABASE_PATH=:memory:`, seed при `onModuleInit` (уже есть).

---

### 2. API unit: `ArticlesService`

**Файл:** `apps/api/src/articles/articles.service.spec.ts`

Моки: `Repository<ArticleEntity>`, `Repository<ArticleLikeEntity>` (или `@nestjs/testing` + `getRepositoryToken`).

| #   | describe          | it                 | Проверка                                                           |
| --- | ----------------- | ------------------ | ------------------------------------------------------------------ |
| 1   | `findAll`         | без фильтров       | `items.length`, `total`, `likesCount` из `countBy` / query builder |
| 2   | `findAll`         | `category=Новости` | только статьи этой категории                                       |
| 3   | `findAll`         | `tag=fsd`          | только статьи с тегом                                              |
| 4   | `findAll`         | `page=2&limit=1`   | вторая страница, `totalPages`                                      |
| 5   | `findOne`         | существующий id    | `ArticleDto` с `content`                                           |
| 6   | `findOne`         | несуществующий id  | `NotFoundException`                                                |
| 7   | `like`            | новый лайк         | `save` like + возврат `likesCount === 1`                           |
| 8   | `like`            | повторный лайк     | без второго `save`, счётчик не меняется                            |
| 9   | `findLikedByUser` | user с лайками     | массив `ArticlePreviewDto[]`                                       |
| 10  | `getLikesCounts`  | несколько статей   | Map с корректными COUNT                                            |

---

### 3. API unit: `AuthService`

**Файл:** `apps/api/src/auth/auth.service.spec.ts`

| #   | describe         | it                          | Проверка                                 |
| --- | ---------------- | --------------------------- | ---------------------------------------- |
| 1   | `login`          | верные credentials          | `AuthResponseDto`, токен в `auth_tokens` |
| 2   | `login`          | неверный пароль             | `UnauthorizedException`                  |
| 3   | `register`       | новый пользователь          | `role: 'user'`, пароль захеширован       |
| 4   | `register`       | короткий пароль             | `BadRequestException`                    |
| 5   | `register`       | дубликат email              | `ConflictException`                      |
| 6   | `getUserByToken` | валидный / невалидный токен | `UserDto` / `null`                       |

---

### 4. Web: роутер и защита маршрутов

**Файл:** `apps/web/src/app/router/__tests__/guards.spec.ts`

| #   | Сценарий               | Действие               | Ожидание           |
| --- | ---------------------- | ---------------------- | ------------------ |
| 1   | Гость → `/profile`     | `beforeEach` без token | redirect `login`   |
| 2   | Авторизован → `/login` | token в store          | redirect `profile` |
| 3   | Гость → `/`            | —                      | без redirect       |

Использовать `createRouter` + `routes` + Pinia с предзаполненным/пустым `useAuthStore`.

---

### 5. Web: API-слой статей

**Файл:** `apps/web/src/entities/article/api/__tests__/articles-api.spec.ts`

Мок `global.fetch` или `vi.mock('@/shared/api')`.

| #   | Функция              | Проверка                                                  |
| --- | -------------------- | --------------------------------------------------------- |
| 1   | `fetchArticles`      | URL `/articles?page=1`, парсинг `ArticlesListResponseDto` |
| 2   | `fetchArticle`       | URL `/articles/:id`                                       |
| 3   | `fetchLikedArticles` | заголовок `Authorization: Bearer ...`                     |
| 4   | `likeArticle`        | `POST`, Bearer, тело ответа `ArticlePreviewDto`           |

---

## P1 — Важно для стабильности

### 6. Web: страницы с TanStack Query

**Подход:** `@vue/test-utils` + `createTestQueryPlugin()` + `vi.stubGlobal('fetch', ...)`.

| Файл                                                           | Сценарии                                           |
| -------------------------------------------------------------- | -------------------------------------------------- |
| `pages/home/ui/__tests__/HomePage.spec.ts`                     | loading → список карточек; error state             |
| `pages/article/ui/__tests__/ArticlePage.spec.ts`               | заголовок, `v-html` контент, кнопка лайка          |
| `pages/profile/ui/__tests__/ProfilePage.spec.ts`               | список лайкнутых; пустой список                    |
| `features/like-article/ui/__tests__/LikeArticleButton.spec.ts` | без auth → `router.push(login)`; с auth → `mutate` |

---

### 7. Web: `useLikeArticleMutation` — инвалидация кэша

**Файл:** `apps/web/src/features/like-article/model/__tests__/use-like-article-mutation.spec.ts`

| #   | Проверка                                                                      |
| --- | ----------------------------------------------------------------------------- |
| 1   | После успеха — `invalidateQueries` для `articleQueryKeys.lists()` и `liked()` |
| 2   | `setQueryData` для `articleQueryKeys.detail(id)` обновляет `likesCount`       |

Использовать `@tanstack/vue-query` `QueryClient` с `logger: false` в тесте.

---

### 8. Web: `auth-store` и `apiFetch`

| Файл                                               | Сценарии                                                  |
| -------------------------------------------------- | --------------------------------------------------------- |
| `features/auth/model/__tests__/auth-store.spec.ts` | login сохраняет token/user в localStorage; logout очищает |
| `shared/api/__tests__/apiFetch.spec.ts`            | `!ok` → `ApiError` с `message` из JSON                    |

---

### 9. API e2e: фильтры и пагинация

**Файл:** `apps/api/test/articles.e2e-spec.ts`

| #   | Запрос                                  | Ожидание                            |
| --- | --------------------------------------- | ----------------------------------- |
| 1   | `GET /api/articles?category=Разработка` | 1 статья (id `2`)                   |
| 2   | `GET /api/articles?tag=likes`           | статья `3`                          |
| 3   | `GET /api/articles?limit=1&page=1`      | `items.length === 1`, `total === 3` |

---

### 10. Contracts (опционально, type-only)

**Файл:** `packages/contracts/src/__tests__/contracts.spec.ts` — только если появятся runtime-валидаторы (zod). Сейчас **не обязательно** (чистые типы).

---

## P2 — Желательно позже

### 11. E2E браузер (Playwright)

**Папка:** `apps/web/e2e/` или корень `e2e/`

| #   | Сценарий                                       |
| --- | ---------------------------------------------- |
| 1   | Открыть `/` → видны 3 статьи из seed           |
| 2   | Клик по статье → контент, кнопка ♥             |
| 3   | Login `user@example.com` → redirect `/profile` |
| 4   | Лайк на странице статьи → счётчик +1           |
| 5   | Профиль → карточки лайкнутых                   |

**CI:** `webServer` поднимает `turbo dev` или отдельно api + `vite preview`.

---

### 12. Seed / DB

**Файл:** `apps/api/src/database/seed/seed.service.spec.ts`

| #   | Сценарий                                   |
| --- | ------------------------------------------ |
| 1   | `run()` на пустой БД → `seeded: true`      |
| 2   | повторный `run()` → `seeded: false`        |
| 3   | `run({ force: true })` → перезапись данных |

---

## Матрица «функция → тесты»

| Функция (ТЗ)               | P0                   | P1                   | P2         |
| -------------------------- | -------------------- | -------------------- | ---------- |
| Список статей              | e2e ✅, service unit | HomePage             | Playwright |
| Фильтры / теги             | service unit         | e2e filters          | —          |
| Пагинация                  | service unit         | e2e pagination       | —          |
| Страница статьи            | e2e ✅               | ArticlePage          | Playwright |
| Логин                      | e2e ✅, validate ✅  | auth-store           | Playwright |
| Регистрация                | e2e ✅               | AuthService unit     | —          |
| Лайк                       | e2e ✅               | LikeButton, mutation | Playwright |
| Лайкнутые в профиле        | e2e ✅               | ProfilePage          | Playwright |
| Счётчик из `article_likes` | service unit         | —                    | —          |
| Роут-guards                | router spec          | —                    | —          |

---

## Порядок внедрения (спринт)

1. **День 1:** P0 §1 (e2e негатив) + P0 §2 (`ArticlesService` unit).
2. **День 2:** P0 §3 (`AuthService` unit) + P0 §4 (router guards).
3. **День 3:** P0 §5 (articles-api) + P1 §6 (HomePage, ArticlePage).
4. **День 4:** P1 §7–8 (mutation, auth-store, apiFetch) + P1 §9 (e2e filters).
5. **Позже:** P2 Playwright + seed unit.

---

## Команды

```bash
# API
cd apps/api && npm test && npm run test:e2e

# Web
cd apps/web && npm test

# Всё из корня
npm test
```

---

## Критерии «достаточно для MVP»

Считать покрытие достаточным, когда выполнено:

- [x] Все пункты **P0** реализованы и зелёные в CI
- [ ] E2e API покрывают happy path + основные 4xx
- [ ] `ArticlesService` unit покрывает лайки и список
- [ ] Web тестирует минимум: guards + 3 страницы (home, article, profile) с моком API
- [ ] Нет регрессий: `npm test` в корне проходит

Ориентир по объёму после P0+P1: **~45–55 тест-кейсов** (сейчас ~14).
