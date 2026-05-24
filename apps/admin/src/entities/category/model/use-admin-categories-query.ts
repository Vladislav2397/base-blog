import { useQuery } from '@tanstack/vue-query'
import { storeToRefs } from 'pinia'
import { computed } from 'vue'

import { useAuthStore } from '@/features/auth'

import { fetchAdminCategories } from '../api/admin-categories-api'
import { categoryQueryKeys } from './category-query-keys'

export function useAdminCategoriesQuery() {
    const authStore = useAuthStore()
    const { token } = storeToRefs(authStore)

    return useQuery({
        queryKey: categoryQueryKeys.list(),
        queryFn: () => fetchAdminCategories(token.value!),
        enabled: computed(() => Boolean(token.value)),
    })
}
