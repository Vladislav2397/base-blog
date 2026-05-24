import { useQuery } from '@tanstack/vue-query'
import { storeToRefs } from 'pinia'
import { computed } from 'vue'

import { useAuthStore } from '@/features/auth'

import { fetchAdminUsers } from '../api/admin-users-api'
import { adminUserQueryKeys } from './admin-user-query-keys'

export function useAdminUsersQuery() {
    const authStore = useAuthStore()
    const { token } = storeToRefs(authStore)

    return useQuery({
        queryKey: adminUserQueryKeys.list(),
        queryFn: () => fetchAdminUsers(token.value!),
        enabled: computed(() => Boolean(token.value)),
    })
}
