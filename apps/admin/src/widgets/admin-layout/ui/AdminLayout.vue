<script setup lang="ts">
import { useRouter } from 'vue-router'

import { useAuthStore } from '@/features/auth'
import { AppButton, AppContainer } from '@/shared/ui'

const router = useRouter()
const authStore = useAuthStore()

function handleLogout() {
    authStore.logout()
    void router.push({ name: 'login' })
}
</script>

<template>
    <div class="layout">
        <aside class="sidebar">
            <div class="brand">BaseBlog Admin</div>
            <nav class="nav">
                <RouterLink
                    class="nav-link"
                    :to="{ name: 'articles' }">
                    Статьи
                </RouterLink>
                <RouterLink
                    class="nav-link"
                    :to="{ name: 'users' }">
                    Пользователи
                </RouterLink>
            </nav>
            <div class="sidebar-footer">
                <p
                    v-if="authStore.user"
                    class="user">
                    {{ authStore.user.email }}
                </p>
                <AppButton
                    variant="ghost"
                    @click="handleLogout">
                    Выйти
                </AppButton>
            </div>
        </aside>
        <div class="content">
            <AppContainer>
                <slot />
            </AppContainer>
        </div>
    </div>
</template>

<style scoped>
.layout {
    display: flex;
    min-height: 100vh;
}

.sidebar {
    display: flex;
    flex-direction: column;
    width: 240px;
    padding: 1.5rem 1rem;
    background: #111827;
    color: #f9fafb;
}

.brand {
    margin-bottom: 2rem;
    font-size: 1.125rem;
    font-weight: 600;
}

.nav {
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
    flex: 1;
}

.nav-link {
    padding: 0.625rem 0.75rem;
    border-radius: 0.375rem;
    color: #d1d5db;
    transition: background-color 0.15s ease;
}

.nav-link:hover {
    background: #1f2937;
    color: #fff;
}

.nav-link.router-link-active {
    background: #2563eb;
    color: #fff;
}

.sidebar-footer {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
    margin-top: auto;
}

.user {
    margin: 0;
    font-size: 0.8125rem;
    color: #9ca3af;
    word-break: break-all;
}

.content {
    flex: 1;
    min-width: 0;
    padding: 2rem 0;
    background: #f3f4f6;
    overflow-x: auto;
}
</style>
