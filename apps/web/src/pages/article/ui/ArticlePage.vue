<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { storeToRefs } from 'pinia'

import { useArticleQuery, useLikedArticlesQuery } from '@/entities/article'
import { useAuthStore } from '@/features/auth'
import { LikeArticleButton } from '@/features/like-article'
import { AppLink } from '@/shared/ui'

const route = useRoute()
const articleId = computed(() => String(route.params.id))

const authStore = useAuthStore()
const { token } = storeToRefs(authStore)

const { data: article, isPending, isError, error } = useArticleQuery(articleId)
const { data: likedArticles } = useLikedArticlesQuery(token)

const isLiked = computed(() => {
    if (article.value?.likedByMe !== undefined) {
        return article.value.likedByMe
    }

    return (
        likedArticles.value?.some(item => item.id === articleId.value) ?? false
    )
})
</script>

<template>
    <article>
        <AppLink to="/">&larr; Назад к списку</AppLink>

        <p
            v-if="isPending"
            class="status">
            Загрузка статьи...
        </p>

        <p
            v-else-if="isError"
            class="status status--error">
            {{ error?.message ?? 'Не удалось загрузить статью' }}
        </p>

        <template v-else-if="article">
            <header class="header">
                <h1 class="title">{{ article.title }}</h1>
                <p class="meta">
                    <span>{{ article.category }}</span>
                    <span>{{ article.publishedAt }}</span>
                </p>
            </header>

            <div
                class="content"
                v-html="article.content" />

            <LikeArticleButton
                :article-id="article.id"
                :likes-count="article.likesCount"
                :is-liked="isLiked" />
        </template>
    </article>
</template>

<style scoped>
.header {
    margin: 1rem 0;
}

.title {
    margin: 0 0 0.5rem;
    font-size: 1.75rem;
}

.meta {
    display: flex;
    gap: 1rem;
    margin: 0;
    color: #6b7280;
    font-size: 0.875rem;
}

.content {
    margin-bottom: 1.5rem;
    line-height: 1.6;
}

.content :deep(p) {
    margin: 0 0 1rem;
}

.status {
    margin-top: 1rem;
    color: #6b7280;
}

.status--error {
    color: #dc2626;
}
</style>
