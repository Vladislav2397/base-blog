<script setup lang="ts">
import { storeToRefs } from 'pinia'

import { ArticleCard, useLikedArticlesQuery } from '@/entities/article'
import { useAuthStore } from '@/features/auth'

const authStore = useAuthStore()
const { token } = storeToRefs(authStore)

const {
    data: likedArticles,
    isPending,
    isError,
    error,
} = useLikedArticlesQuery(token)
</script>

<template>
    <section>
        <h1 class="title">Лайкнутые статьи</h1>
        <p class="subtitle">Личный кабинет пользователя</p>

        <p
            v-if="isPending"
            class="status">
            Загрузка...
        </p>

        <p
            v-else-if="isError"
            class="status status--error">
            {{ error?.message ?? 'Не удалось загрузить лайкнутые статьи' }}
        </p>

        <p
            v-else-if="!likedArticles?.length"
            class="status">
            Вы ещё не лайкнули ни одной статьи
        </p>

        <div
            v-else
            class="list">
            <ArticleCard
                v-for="article in likedArticles"
                :key="article.id"
                :article="article" />
        </div>
    </section>
</template>

<style scoped>
.title {
    margin: 0 0 0.5rem;
    font-size: 1.75rem;
}

.subtitle {
    margin: 0 0 1rem;
    color: #6b7280;
}

.status {
    color: #9ca3af;
}

.status--error {
    color: #dc2626;
}

.list {
    display: grid;
    gap: 1rem;
}
</style>
