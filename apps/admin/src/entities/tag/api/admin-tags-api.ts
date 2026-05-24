import { apiFetch, createAuthHeaders } from '@/shared/api'
import type { ArticleTagsListResponseDto } from '@/shared/types'

export function fetchAdminTags(token: string) {
    return apiFetch<ArticleTagsListResponseDto>('/admin/tags', {
        headers: createAuthHeaders(token),
    })
}
