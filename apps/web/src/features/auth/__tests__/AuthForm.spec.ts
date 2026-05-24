import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { createRouter, createWebHistory } from 'vue-router'

import type { AuthResponseDto } from '@base-blog/contracts'

import { AuthForm } from '@/features/auth'

function createTestRouter() {
    return createRouter({
        history: createWebHistory(),
        routes: [
            {
                path: '/profile',
                name: 'profile',
                component: { template: '<div />' },
            },
        ],
    })
}

describe('AuthForm', () => {
    it('shows validation errors on empty submit', async () => {
        setActivePinia(createPinia())

        const wrapper = mount(AuthForm, {
            global: {
                plugins: [createTestRouter()],
            },
        })

        await wrapper.find('form').trigger('submit.prevent')

        expect(wrapper.text()).toContain('Введите email')
        expect(wrapper.text()).toContain('Введите пароль')
    })

    it('calls login and redirects on valid submit', async () => {
        setActivePinia(createPinia())

        const router = createTestRouter()
        const pushSpy = vi.spyOn(router, 'push')

        const wrapper = mount(AuthForm, {
            global: {
                plugins: [router],
            },
        })

        const { useAuthStore } = await import('@/features/auth')
        const authStore = useAuthStore()

        authStore.login = vi
            .fn<(email: string, password: string) => Promise<AuthResponseDto>>()
            .mockResolvedValue({
                token: 'token',
                user: {
                    id: '1',
                    email: 'user@example.com',
                    name: 'User',
                    role: 'user',
                },
            })

        await wrapper.find('input[name="email"]').setValue('user@example.com')
        await wrapper.find('input[name="password"]').setValue('123456')
        await wrapper.find('form').trigger('submit.prevent')

        expect(authStore.login).toHaveBeenCalledWith(
            'user@example.com',
            '123456',
        )
        expect(pushSpy).toHaveBeenCalledWith('/profile')
    })
})
