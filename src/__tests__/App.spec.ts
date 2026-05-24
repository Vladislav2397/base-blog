import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { createPinia } from 'pinia'
import { createRouter, createWebHistory } from 'vue-router'

import App from '@/app/App.vue'
import { routes } from '@/app/router/routes'

function createTestRouter() {
    return createRouter({
        history: createWebHistory(),
        routes,
    })
}

describe('App', () => {
    it('renders layout with home page content', async () => {
        const router = createTestRouter()
        await router.push('/')
        await router.isReady()

        const wrapper = mount(App, {
            global: {
                plugins: [createPinia(), router],
            },
        })

        expect(wrapper.text()).toContain('BaseBlog')
        expect(wrapper.text()).toContain('Статьи')
    })
})
