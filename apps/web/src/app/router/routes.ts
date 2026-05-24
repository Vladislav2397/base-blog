import type { RouteRecordRaw } from 'vue-router'

import { HomePage } from '@/pages/home'
import { ArticlePage } from '@/pages/article'
import { LoginPage } from '@/pages/login'
import { RegisterPage } from '@/pages/register'
import { ProfilePage } from '@/pages/profile'

export const routes: RouteRecordRaw[] = [
    {
        path: '/',
        name: 'home',
        component: HomePage,
        meta: { title: 'Статьи' },
    },
    {
        path: '/articles/:id',
        name: 'article',
        component: ArticlePage,
        meta: { title: 'Статья' },
    },
    {
        path: '/login',
        name: 'login',
        component: LoginPage,
        meta: { title: 'Вход', guestOnly: true },
    },
    {
        path: '/register',
        name: 'register',
        component: RegisterPage,
        meta: { title: 'Регистрация', guestOnly: true },
    },
    {
        path: '/profile',
        name: 'profile',
        component: ProfilePage,
        meta: { title: 'Лайкнутые статьи', requiresAuth: true },
    },
]
