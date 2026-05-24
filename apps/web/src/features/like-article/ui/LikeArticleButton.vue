<script setup lang="ts">
import { useRouter } from 'vue-router'

import { useAuthStore } from '@/features/auth'
import { AppButton } from '@/shared/ui'

import { useLikeArticleMutation } from '../model/use-like-article-mutation'

const props = defineProps<{
    articleId: string
    likesCount: number
}>()

const router = useRouter()
const authStore = useAuthStore()
const { mutate, isPending, isError, error } = useLikeArticleMutation()

function handleLike() {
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
            :loading="isPending"
            @click="handleLike">
            ♥ {{ likesCount }}
        </AppButton>
        <p
            v-if="isError"
            class="error">
            {{ error?.message ?? 'Не удалось поставить лайк' }}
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

.error {
    margin: 0;
    font-size: 0.875rem;
    color: #dc2626;
}
</style>
