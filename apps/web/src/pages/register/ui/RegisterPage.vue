<script setup lang="ts">
import { RegisterForm } from '@/features/auth'
</script>

<template>
    <section class="page">
        <h1 class="title">Регистрация</h1>
        <p class="subtitle">Создайте аккаунт, чтобы лайкать статьи</p>
        <RegisterForm />
        <p class="footer">
            Уже есть аккаунт?
            <RouterLink to="/login">Войти</RouterLink>
        </p>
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

.footer {
    margin: 1.5rem 0 0;
    font-size: 0.9375rem;
    color: #6b7280;
}

.footer a {
    color: #2563eb;
    font-weight: 500;
}

.footer a:hover {
    color: #1d4ed8;
}
</style>
