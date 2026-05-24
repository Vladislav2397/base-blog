<script setup lang="ts">
import { AuthForm } from '@/features/auth'
</script>

<template>
    <div class="page">
        <div class="card">
            <h1 class="title">Вход в админку</h1>
            <AuthForm />
        </div>
    </div>
</template>

<style scoped>
.page {
    display: flex;
    align-items: center;
    justify-content: center;
    min-height: 100vh;
    padding: 2rem 1rem;
    background: #f3f4f6;
}

.card {
    width: 100%;
    max-width: 28rem;
    padding: 2rem;
    background: #fff;
    border-radius: 0.5rem;
    box-shadow: 0 1px 3px rgb(0 0 0 / 10%);
}

.title {
    margin: 0 0 0.5rem;
    font-size: 1.5rem;
}

.subtitle {
    margin: 0 0 1.5rem;
    color: #6b7280;
}
</style>
