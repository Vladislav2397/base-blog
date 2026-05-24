import { computed, ref } from 'vue'
import { defineStore } from 'pinia'

import type { UserDto } from '@/shared/types'

import { login as loginRequest } from '../api/login'
import { register as registerRequest } from '../api/register'
import type { RegisterCredentialsDto } from './types'

const TOKEN_STORAGE_KEY = 'baseblog_token'
const USER_STORAGE_KEY = 'baseblog_user'

function readStoredUser(): UserDto | null {
    const raw = localStorage.getItem(USER_STORAGE_KEY)

    if (!raw) {
        return null
    }

    try {
        return JSON.parse(raw) as UserDto
    } catch {
        return null
    }
}

export const useAuthStore = defineStore('auth', () => {
    const user = ref<UserDto | null>(readStoredUser())
    const token = ref<string | null>(localStorage.getItem(TOKEN_STORAGE_KEY))
    const isLoading = ref(false)
    const error = ref<string | null>(null)

    const isAuthenticated = computed(() => Boolean(token.value && user.value))

    function applyAuthResponse(response: {
        token: string
        user: UserDto
    }) {
        token.value = response.token
        user.value = response.user

        localStorage.setItem(TOKEN_STORAGE_KEY, response.token)
        localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(response.user))
    }

    async function login(email: string, password: string) {
        isLoading.value = true
        error.value = null

        try {
            const response = await loginRequest({ email, password })
            applyAuthResponse(response)

            return response
        } catch (cause) {
            error.value =
                cause instanceof Error
                    ? cause.message
                    : 'Не удалось выполнить вход'
            throw cause
        } finally {
            isLoading.value = false
        }
    }

    async function register(credentials: RegisterCredentialsDto) {
        isLoading.value = true
        error.value = null

        try {
            const response = await registerRequest(credentials)
            applyAuthResponse(response)

            return response
        } catch (cause) {
            error.value =
                cause instanceof Error
                    ? cause.message
                    : 'Не удалось зарегистрироваться'
            throw cause
        } finally {
            isLoading.value = false
        }
    }

    function logout() {
        user.value = null
        token.value = null
        error.value = null

        localStorage.removeItem(TOKEN_STORAGE_KEY)
        localStorage.removeItem(USER_STORAGE_KEY)
    }

    function clearError() {
        error.value = null
    }

    return {
        user,
        token,
        isLoading,
        error,
        isAuthenticated,
        login,
        register,
        logout,
        clearError,
    }
})
