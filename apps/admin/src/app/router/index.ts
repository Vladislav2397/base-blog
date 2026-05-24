import { createRouter, createWebHistory } from 'vue-router'

import { useAuthStore } from '@/features/auth'

import { routes } from './routes'

const router = createRouter({
    history: createWebHistory(import.meta.env.BASE_URL),
    routes,
    scrollBehavior() {
        return { top: 0 }
    },
})

router.beforeEach(to => {
    const authStore = useAuthStore()

    if (to.meta.requiresAdmin) {
        if (!authStore.isAuthenticated) {
            return { name: 'login' }
        }

        if (!authStore.isAdmin) {
            authStore.logout()
            return { name: 'login' }
        }
    }

    if (to.meta.guestOnly && authStore.isAuthenticated && authStore.isAdmin) {
        return { name: 'articles' }
    }
})

router.afterEach(to => {
    const title =
        typeof to.meta.title === 'string' ? to.meta.title : 'Admin'
    document.title = `${title} | BaseBlog Admin`
})

export default router
