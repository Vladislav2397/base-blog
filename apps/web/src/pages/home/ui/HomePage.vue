<script setup lang="ts">
import { ArticleCard } from '@/entities/article'
import type { ArticlePreview } from '@/shared/types'

const articles: ArticlePreview[] = [
    {
        id: '1',
        title: 'Добро пожаловать в BaseBlog',
        excerpt: 'Базовый лейаут проекта готов. Здесь будет список статей.',
        category: 'Новости',
        tags: ['baseblog'],
        likesCount: 0,
        publishedAt: '2026-05-24',
    },
]
</script>

<template>
    <section>
        <h1 class="title">Статьи</h1>
        <p class="subtitle">Список публикаций блога</p>

        <div class="list">
            <ArticleCard
                v-for="article in articles"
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

.list {
    display: grid;
    gap: 1rem;
}
</style>
