import { useMutation, useQueryClient } from '@tanstack/vue-query'
import { storeToRefs } from 'pinia'

import { useAuthStore } from '@/features/auth'
import type { CreateArticleDto, UpdateArticleDto } from '@/shared/types'

import {
    createAdminArticle,
    deleteAdminArticle,
    updateAdminArticle,
} from '../api/admin-articles-api'
import { adminArticleQueryKeys } from './admin-article-query-keys'

export function useCreateArticleMutation() {
    const authStore = useAuthStore()
    const { token } = storeToRefs(authStore)
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: (data: CreateArticleDto) =>
            createAdminArticle(token.value!, data),
        onSuccess: () => {
            void queryClient.invalidateQueries({
                queryKey: adminArticleQueryKeys.lists(),
            })
        },
    })
}

export function useUpdateArticleMutation() {
    const authStore = useAuthStore()
    const { token } = storeToRefs(authStore)
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: ({
            id,
            data,
        }: {
            id: string
            data: UpdateArticleDto
        }) => updateAdminArticle(token.value!, id, data),
        onSuccess: (_, { id }) => {
            void queryClient.invalidateQueries({
                queryKey: adminArticleQueryKeys.lists(),
            })
            void queryClient.invalidateQueries({
                queryKey: adminArticleQueryKeys.detail(id),
            })
        },
    })
}

export function useDeleteArticleMutation() {
    const authStore = useAuthStore()
    const { token } = storeToRefs(authStore)
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: (id: string) => deleteAdminArticle(token.value!, id),
        onSuccess: () => {
            void queryClient.invalidateQueries({
                queryKey: adminArticleQueryKeys.lists(),
            })
        },
    })
}
