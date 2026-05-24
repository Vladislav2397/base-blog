import { useMutation, useQueryClient } from '@tanstack/vue-query'
import type { ArticleDto } from '@/shared/types'

import { articleQueryKeys, toggleArticleLike } from '@/entities/article'
import { useAuthStore } from '@/features/auth'

export function useLikeArticleMutation() {
    const authStore = useAuthStore()
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: (articleId: string) => {
            if (!authStore.token) {
                throw new Error('Требуется авторизация')
            }

            return toggleArticleLike(articleId, authStore.token)
        },
        onSuccess: (updatedArticle, articleId) => {
            queryClient.setQueryData<ArticleDto>(
                articleQueryKeys.detail(articleId),
                current =>
                    current
                        ? {
                              ...current,
                              likesCount: updatedArticle.likesCount,
                              likedByMe: updatedArticle.likedByMe,
                          }
                        : current,
            )

            queryClient.invalidateQueries({
                queryKey: articleQueryKeys.lists(),
            })
            queryClient.invalidateQueries({
                queryKey: articleQueryKeys.liked(),
            })
        },
    })
}
