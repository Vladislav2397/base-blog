<script setup lang="ts">
import { AppContainer, AppLink } from '@/shared/ui'
import { APP_NAME } from '@/shared/config'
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
                <AppLink to="/profile">Лайкнутые</AppLink>
                <AppLink to="/login">Войти</AppLink>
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
    gap: 1rem;
    font-size: 0.9375rem;
}
</style>
