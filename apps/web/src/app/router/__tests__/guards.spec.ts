import { describe, it, expect, beforeEach } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { createRouter, createWebHistory } from 'vue-router'

import { useAuthStore } from '@/features/auth'

import { routes } from '../routes'

function createTestRouter() {
    const router = createRouter({
        history: createWebHistory(),
        routes,
    })

    router.beforeEach(to => {
        const authStore = useAuthStore()

        if (to.meta.requiresAuth && !authStore.isAuthenticated) {
            return { name: 'login' }
        }

        if (to.meta.guestOnly && authStore.isAuthenticated) {
            return { name: 'profile' }
        }
    })

    return router
}

describe('router auth guards', () => {
    beforeEach(() => {
        setActivePinia(createPinia())
        localStorage.clear()
    })

    it('redirects guest from /profile to login', async () => {
        const router = createTestRouter()

        await router.push('/profile')
        await router.isReady()

        expect(router.currentRoute.value.name).toBe('login')
    })

    it('redirects authenticated user from /register to profile', async () => {
        const router = createTestRouter()
        const authStore = useAuthStore()

        authStore.$patch({
            token: 'token',
            user: {
                id: '1',
                email: 'user@example.com',
                name: 'User',
                role: 'user',
            },
        })

        await router.push('/register')
        await router.isReady()

        expect(router.currentRoute.value.name).toBe('profile')
    })

    it('redirects authenticated user from /login to profile', async () => {
        const router = createTestRouter()
        const authStore = useAuthStore()

        authStore.$patch({
            token: 'token',
            user: {
                id: '1',
                email: 'user@example.com',
                name: 'User',
                role: 'user',
            },
        })

        await router.push('/login')
        await router.isReady()

        expect(router.currentRoute.value.name).toBe('profile')
    })

    it('allows guest to open home page', async () => {
        const router = createTestRouter()

        await router.push('/')
        await router.isReady()

        expect(router.currentRoute.value.name).toBe('home')
    })
})
