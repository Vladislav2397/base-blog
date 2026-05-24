<script setup lang="ts">
import { ArticleCard, useArticlesQuery } from '@/entities/article'

const { data, isPending, isError, error } = useArticlesQuery()
</script>

<template>
    <section>
        <h1 class="title">Статьи</h1>
        <p class="subtitle">Список публикаций блога</p>

        <p
            v-if="isPending"
            class="status">
            Загрузка статей...
        </p>

        <p
            v-else-if="isError"
            class="status status--error">
            {{ error?.message ?? 'Не удалось загрузить статьи' }}
        </p>

        <p
            v-else-if="!data?.items.length"
            class="status">
            Статей пока нет
        </p>

        <div
            v-else
            class="list">
            <ArticleCard
                v-for="article in data.items"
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
    margin: 0 0 1.5rem;
    color: #6b7280;
}

.status {
    color: #6b7280;
}

.status--error {
    color: #dc2626;
}

.list {
    display: grid;
    gap: 1rem;
}
</style>
