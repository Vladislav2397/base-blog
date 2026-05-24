import type { ArticlesListParamsDto } from '@base-blog/contracts'
import { useQuery } from '@tanstack/vue-query'
import { storeToRefs } from 'pinia'
import { computed, type MaybeRefOrGetter, toValue } from 'vue'

import { useAuthStore } from '@/features/auth'

import { fetchAdminArticles } from '../api/admin-articles-api'
import { adminArticleQueryKeys } from './admin-article-query-keys'

export function useAdminArticlesQuery(
    params?: MaybeRefOrGetter<ArticlesListParamsDto | undefined>,
) {
    const authStore = useAuthStore()
    const { token } = storeToRefs(authStore)
    const queryParams = computed(() => toValue(params))

    return useQuery({
        queryKey: computed(() =>
            adminArticleQueryKeys.list(queryParams.value),
        ),
        queryFn: () =>
            fetchAdminArticles(token.value!, queryParams.value),
        enabled: computed(() => Boolean(token.value)),
    })
}
