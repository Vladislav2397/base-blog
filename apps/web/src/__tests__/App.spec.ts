import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { createPinia } from 'pinia'
import { createRouter, createWebHistory } from 'vue-router'

import App from '@/app/App.vue'
import { routes } from '@/app/router/routes'
import { createTestQueryPlugin } from '@/shared/lib/test/create-test-query-client'

function createTestRouter() {
    return createRouter({
        history: createWebHistory(),
        routes,
    })
}

describe('App', () => {
    beforeEach(() => {
        vi.stubGlobal(
            'fetch',
            vi.fn().mockResolvedValue({
                ok: true,
                json: async () => ({
                    items: [
                        {
                            id: '1',
                            title: 'Добро пожаловать в BaseBlog',
                            excerpt: 'Базовый лейаут проекта готов.',
                            category: 'Новости',
                            tags: ['baseblog'],
                            likesCount: 0,
                            publishedAt: '2026-05-24',
                        },
                    ],
                    total: 1,
                    page: 1,
                    limit: 10,
                    totalPages: 1,
                }),
            }),
        )
    })

    it('renders layout with home page content', async () => {
        const router = createTestRouter()
        await router.push('/')
        await router.isReady()

        const [vueQueryPlugin, vueQueryOptions] = createTestQueryPlugin()

        const wrapper = mount(App, {
            global: {
                plugins: [
                    createPinia(),
                    [vueQueryPlugin, vueQueryOptions],
                    router,
                ],
            },
        })

        await vi.waitFor(() => {
            expect(wrapper.text()).toContain('Добро пожаловать в BaseBlog')
        })

        expect(wrapper.text()).toContain('BaseBlog')
        expect(wrapper.text()).toContain('Статьи')
    })
})
