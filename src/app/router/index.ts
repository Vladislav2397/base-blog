import { createRouter, createWebHistory } from 'vue-router'

import { routes } from './routes'

const router = createRouter({
    history: createWebHistory(import.meta.env.BASE_URL),
    routes,
    scrollBehavior() {
        return { top: 0 }
    },
})

router.afterEach((to) => {
    const title = typeof to.meta.title === 'string' ? to.meta.title : 'BaseBlog'
    document.title = `${title} | BaseBlog`
})

export default router
