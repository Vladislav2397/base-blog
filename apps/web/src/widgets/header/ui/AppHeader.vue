<script setup lang="ts">
import { useRouter } from 'vue-router'

import { useAuthStore } from '@/features/auth'
import { AppContainer, AppLink } from '@/shared/ui'
import { APP_NAME } from '@/shared/config'

const router = useRouter()
const authStore = useAuthStore()

function handleLogout() {
    authStore.logout()
    router.push('/login')
}
</script>

<template>
    <header class="header">
        <AppContainer class="inner">
            <AppLink
                class="logo"
                to="/">
                {{ APP_NAME }}
            </AppLink>

            <nav class="nav">
                <AppLink to="/">Статьи</AppLink>
                <AppLink
                    v-if="authStore.isAuthenticated"
                    to="/profile">
                    Лайкнутые
                </AppLink>
                <template v-if="!authStore.isAuthenticated">
                    <AppLink to="/login">Войти</AppLink>
                    <AppLink to="/register">Регистрация</AppLink>
                </template>
                <template v-else>
                    <span class="user">{{ authStore.user?.email }}</span>
                    <button
                        class="logout"
                        type="button"
                        @click="handleLogout">
                        Выйти
                    </button>
                </template>
            </nav>
        </AppContainer>
    </header>
</template>

<style scoped>
.header {
    border-bottom: 1px solid #e5e7eb;
    background: #fff;
}

.inner {
    display: flex;
    align-items: center;
    justify-content: space-between;
    min-height: 3.5rem;
}

.logo {
    font-size: 1.125rem;
    font-weight: 700;
    color: #111827;
}

.nav {
    display: flex;
    align-items: center;
    gap: 1rem;
    font-size: 0.9375rem;
}

.user {
    color: #6b7280;
}

.logout {
    padding: 0;
    border: none;
    font: inherit;
    color: #2563eb;
    background: none;
    cursor: pointer;
}

.logout:hover {
    color: #1d4ed8;
}
</style>
