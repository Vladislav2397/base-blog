import type { UserRoleDto } from '@base-blog/contracts'

export interface SeedUser {
    id: string
    email: string
    name: string
    role: UserRoleDto
    password: string
}

export interface SeedArticle {
    id: string
    title: string
    excerpt: string
    content: string
    category: string
    tags: string[]
    publishedAt: string
}

export interface SeedLike {
    userId: string
    articleId: string
}

export const seedUsers: SeedUser[] = [
    {
        id: 'user-1',
        email: 'user@example.com',
        name: 'Тестовый пользователь',
        role: 'user',
        password: 'password123',
    },
    {
        id: 'admin-1',
        email: 'admin@example.com',
        name: 'Администратор',
        role: 'admin',
        password: 'admin12345',
    },
]

export const seedArticles: SeedArticle[] = [
    {
        id: '1',
        title: 'Добро пожаловать в BaseBlog',
        excerpt: 'Базовый лейаут проекта готов. Здесь будет список статей.',
        content:
            '<p>BaseBlog — минимальный блог с фронтендом на Vue и API на NestJS.</p><p>Это моковая статья для разработки интерфейса.</p>',
        category: 'Новости',
        tags: ['baseblog', 'mvp'],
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
        publishedAt: '2026-05-22',
    },
    {
        id: '3',
        title: 'Лайки и личный кабинет',
        excerpt:
            'Пользователь может лайкать статьи и смотреть избранное в профиле.',
        content:
            '<p>После авторизации отправляйте POST на <code>/api/articles/:id/like</code> с Bearer-токеном.</p>',
        category: 'Функции',
        tags: ['likes', 'auth'],
        publishedAt: '2026-05-24',
    },
]

export const seedLikes: SeedLike[] = [
    { userId: 'user-1', articleId: '1' },
    { userId: 'user-1', articleId: '2' },
]
