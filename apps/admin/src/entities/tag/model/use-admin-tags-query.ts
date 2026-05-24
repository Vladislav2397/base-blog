import { useQuery } from '@tanstack/vue-query'
import { storeToRefs } from 'pinia'
import { computed } from 'vue'

import { useAuthStore } from '@/features/auth'

import { fetchAdminTags } from '../api/admin-tags-api'
import { tagQueryKeys } from './tag-query-keys'

export function useAdminTagsQuery() {
    const authStore = useAuthStore()
    const { token } = storeToRefs(authStore)

    return useQuery({
        queryKey: tagQueryKeys.list(),
        queryFn: () => fetchAdminTags(token.value!),
        enabled: computed(() => Boolean(token.value)),
    })
}
