<script setup lang="ts">
import { useRoute } from 'vue-router'
import { AppLink } from '@/shared/ui'

const route = useRoute()
const articleId = route.params.id
</script>

<template>
    <article>
        <AppLink to="/">&larr; Назад к списку</AppLink>
        <h1 class="title">Статья #{{ articleId }}</h1>
        <p class="placeholder">Здесь будет содержимое статьи.</p>
    </article>
</template>

<style scoped>
.title {
    margin: 1rem 0 0.5rem;
    font-size: 1.75rem;
}

.placeholder {
    color: #6b7280;
}
</style>
