import { mount } from '@vue/test-utils'
import { createPinia } from 'pinia'
import { describe, expect, it } from 'vitest'
import { VueQueryPlugin } from '@tanstack/vue-query'
import { createRouter, createWebHistory } from 'vue-router'

import App from '@/app/App.vue'
import { createQueryClient } from '@/shared/lib/vue-query'

describe('App', () => {
    it('renders login page without layout', async () => {
        const router = createRouter({
            history: createWebHistory(),
            routes: [
                {
                    path: '/login',
                    name: 'login',
                    component: { template: '<div>Login</div>' },
                    meta: { guestOnly: true },
                },
            ],
        })

        await router.push('/login')
        await router.isReady()

        const wrapper = mount(App, {
            global: {
                plugins: [
                    createPinia(),
                    [VueQueryPlugin, { queryClient: createQueryClient() }],
                    router,
                ],
            },
        })

        expect(wrapper.text()).toContain('Login')
    })
})
