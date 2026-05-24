import { apiFetch, createAuthHeaders } from '@/shared/api'
import type { ArticleCategoriesListResponseDto } from '@/shared/types'

export function fetchAdminCategories(token: string) {
    return apiFetch<ArticleCategoriesListResponseDto>('/admin/categories', {
        headers: createAuthHeaders(token),
    })
}
