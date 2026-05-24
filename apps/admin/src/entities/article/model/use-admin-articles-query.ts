import { useQuery } from '@tanstack/vue-query'
import { storeToRefs } from 'pinia'
import { computed } from 'vue'

import { useAuthStore } from '@/features/auth'

import { fetchAdminArticles } from '../api/admin-articles-api'
import { adminArticleQueryKeys } from './admin-article-query-keys'

export function useAdminArticlesQuery() {
    const authStore = useAuthStore()
    const { token } = storeToRefs(authStore)

    return useQuery({
        queryKey: adminArticleQueryKeys.list(),
        queryFn: () => fetchAdminArticles(token.value!),
        enabled: computed(() => Boolean(token.value)),
    })
}
