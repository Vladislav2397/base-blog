<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'

import { useAuthStore } from '@/features/auth'
import { AppButton } from '@/shared/ui'

import { useLikeArticleMutation } from '../model/use-like-article-mutation'

const props = defineProps<{
    articleId: string
    likesCount: number
    isLiked?: boolean
}>()

const router = useRouter()
const authStore = useAuthStore()
const { mutate, isPending, isError, error } = useLikeArticleMutation()

const label = computed(() =>
    props.isLiked ? 'Убрать лайк' : 'Поставить лайк',
)

function handleToggleLike() {
    if (!authStore.isAuthenticated) {
        void router.push({ name: 'login' })
        return
    }

    mutate(props.articleId)
}
</script>

<template>
    <div class="like">
        <AppButton
            variant="ghost"
            class="like-button"
            :class="{ 'like-button--active': isLiked }"
            :loading="isPending"
            :aria-pressed="isLiked"
            :aria-label="label"
            @click="handleToggleLike">
            <span
                class="like-icon"
                aria-hidden="true">
                {{ isLiked ? '♥' : '♡' }}
            </span>
            {{ likesCount }}
        </AppButton>
        <p
            v-if="isError"
            class="error">
            {{ error?.message ?? 'Не удалось обновить лайк' }}
        </p>
    </div>
</template>

<style scoped>
.like {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 0.5rem;
}

.like-button {
    gap: 0.375rem;
}

.like-button--active {
    color: #dc2626;
    border-color: #fecaca;
    background: #fef2f2;
}

.like-icon {
    font-size: 1.125rem;
    line-height: 1;
}

.error {
    margin: 0;
    font-size: 0.875rem;
    color: #dc2626;
}
</style>
