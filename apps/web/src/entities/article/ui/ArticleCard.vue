<script setup lang="ts">
import type { ArticlePreviewDto } from '@/shared/types'
import { AppLink } from '@/shared/ui'

defineProps<{
    article: ArticlePreviewDto
}>()
</script>

<template>
    <article class="article-card">
        <h2 class="title">
            <AppLink :to="`/articles/${article.id}`">
                {{ article.title }}
            </AppLink>
        </h2>
        <p class="excerpt">{{ article.excerpt }}</p>
        <footer class="meta">
            <span>{{ article.category }}</span>
            <span>{{ article.likesCount }} лайков</span>
        </footer>
    </article>
</template>

<style scoped>
.article-card {
    padding: 1.25rem;
    border: 1px solid #e5e7eb;
    border-radius: 0.5rem;
    background: #fff;
}

.title {
    margin: 0 0 0.5rem;
    font-size: 1.125rem;
}

.excerpt {
    margin: 0 0 0.75rem;
    color: #6b7280;
}

.meta {
    display: flex;
    gap: 1rem;
    font-size: 0.875rem;
    color: #9ca3af;
}
</style>
