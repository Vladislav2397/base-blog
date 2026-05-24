import { useMutation, useQueryClient } from '@tanstack/vue-query'
import type { Article } from '@/shared/types'

import { articleQueryKeys, likeArticle } from '@/entities/article'
import { useAuthStore } from '@/features/auth'

export function useLikeArticleMutation() {
    const authStore = useAuthStore()
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: (articleId: string) => {
            if (!authStore.token) {
                throw new Error('Требуется авторизация')
            }

            return likeArticle(articleId, authStore.token)
        },
        onSuccess: (updatedArticle, articleId) => {
            queryClient.setQueryData<Article>(
                articleQueryKeys.detail(articleId),
                (current) =>
                    current
                        ? {
                              ...current,
                              likesCount: updatedArticle.likesCount,
                          }
                        : current,
            )

            queryClient.invalidateQueries({ queryKey: articleQueryKeys.lists() })
            queryClient.invalidateQueries({ queryKey: articleQueryKeys.liked() })
        },
    })
}
