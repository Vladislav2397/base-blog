import type { Article, User } from '../types'

export const mockArticles: Article[] = [
    {
        id: '1',
        title: 'Добро пожаловать в BaseBlog',
        excerpt: 'Базовый лейаут проекта готов. Здесь будет список статей.',
        content:
            '<p>BaseBlog — минимальный блог с фронтендом на Vue и API на NestJS.</p><p>Это моковая статья для разработки интерфейса.</p>',
        category: 'Новости',
        tags: ['baseblog', 'mvp'],
        likesCount: 3,
        publishedAt: '2026-05-20',
    },
    {
        id: '2',
        title: 'Как устроен Feature-Sliced Design',
        excerpt: 'Краткий обзор слоёв FSD и зачем они нужны во фронтенде.',
        content:
            '<h2>Слои</h2><p>app, pages, widgets, features, entities, shared — от общего к частному.</p>',
        category: 'Разработка',
        tags: ['fsd', 'frontend'],
        likesCount: 12,
        publishedAt: '2026-05-22',
    },
    {
        id: '3',
        title: 'Лайки и личный кабинет',
        excerpt: 'Пользователь может лайкать статьи и смотреть избранное в профиле.',
        content:
            '<p>После авторизации отправляйте POST на <code>/api/articles/:id/like</code> с Bearer-токеном.</p>',
        category: 'Функции',
        tags: ['likes', 'auth'],
        likesCount: 7,
        publishedAt: '2026-05-24',
    },
]

export const mockUsers: User[] = [
    {
        id: 'user-1',
        email: 'user@example.com',
        name: 'Тестовый пользователь',
        role: 'user',
        password: 'password123',
    },
]

/** articleId -> Set of userId */
export const articleLikes = new Map<string, Set<string>>()

/** userId -> Set of articleId */
export const userLikedArticles = new Map<string, Set<string>>()

articleLikes.set('1', new Set(['user-1']))
articleLikes.set('2', new Set(['user-1']))

userLikedArticles.set('user-1', new Set(['1', '2']))
