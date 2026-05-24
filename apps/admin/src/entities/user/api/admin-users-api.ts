import { apiFetch, createAuthHeaders } from '@/shared/api'
import type { AdminUsersListResponseDto } from '@/shared/types'

export function fetchAdminUsers(token: string) {
    return apiFetch<AdminUsersListResponseDto>('/admin/users', {
        headers: createAuthHeaders(token),
    })
}
