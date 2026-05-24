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

router.beforeEach((to) => {
    const authStore = useAuthStore()

    if (to.meta.requiresAuth && !authStore.isAuthenticated) {
        return { name: 'login' }
    }

    if (to.meta.guestOnly && authStore.isAuthenticated) {
        return { name: 'profile' }
    }
})

router.afterEach((to) => {
    const title = typeof to.meta.title === 'string' ? to.meta.title : 'BaseBlog'
    document.title = `${title} | BaseBlog`
})

export default router
