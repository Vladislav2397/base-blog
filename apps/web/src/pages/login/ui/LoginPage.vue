<script setup lang="ts">
import { AuthForm } from '@/features/auth'
</script>

<template>
    <section class="page">
        <h1 class="title">Вход</h1>
        <p class="subtitle">Авторизация по email и паролю</p>
        <AuthForm />
    </section>
</template>

<style scoped>
.page {
    max-width: 28rem;
}

.title {
    margin: 0 0 0.5rem;
    font-size: 1.75rem;
}

.subtitle {
    margin: 0 0 1.5rem;
    color: #6b7280;
}
</style>
