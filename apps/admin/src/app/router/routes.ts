import type { RouteRecordRaw } from 'vue-router'

import { ArticleFormPage } from '@/pages/article-form'
import { ArticlesListPage } from '@/pages/articles-list'
import { LoginPage } from '@/pages/login'
import { UsersPage } from '@/pages/users'

export const routes: RouteRecordRaw[] = [
    {
        path: '/',
        redirect: { name: 'articles' },
    },
    {
        path: '/login',
        name: 'login',
        component: LoginPage,
        meta: { title: 'Вход', guestOnly: true },
    },
    {
        path: '/articles',
        name: 'articles',
        component: ArticlesListPage,
        meta: { title: 'Статьи', requiresAdmin: true },
    },
    {
        path: '/articles/new',
        name: 'article-create',
        component: ArticleFormPage,
        meta: { title: 'Новая статья', requiresAdmin: true },
    },
    {
        path: '/articles/:id/edit',
        name: 'article-edit',
        component: ArticleFormPage,
        meta: { title: 'Редактирование', requiresAdmin: true },
    },
    {
        path: '/users',
        name: 'users',
        component: UsersPage,
        meta: { title: 'Пользователи', requiresAdmin: true },
    },
]
