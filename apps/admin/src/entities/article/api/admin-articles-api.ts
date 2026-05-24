import { apiFetch, createAuthHeaders } from '@/shared/api'
import type {
    ArticleDto,
    ArticlesListResponseDto,
    CreateArticleDto,
    UpdateArticleDto,
} from '@/shared/types'

export function fetchAdminArticles(token: string) {
    return apiFetch<ArticlesListResponseDto>('/admin/articles', {
        headers: createAuthHeaders(token),
    })
}

export function fetchArticle(id: string) {
    return apiFetch<ArticleDto>(`/articles/${id}`)
}

export function createAdminArticle(token: string, data: CreateArticleDto) {
    return apiFetch<ArticleDto>('/admin/articles', {
        method: 'POST',
        headers: createAuthHeaders(token),
        body: JSON.stringify(data),
    })
}

export function updateAdminArticle(
    token: string,
    id: string,
    data: UpdateArticleDto,
) {
    return apiFetch<ArticleDto>(`/admin/articles/${id}`, {
        method: 'PATCH',
        headers: createAuthHeaders(token),
        body: JSON.stringify(data),
    })
}

export function deleteAdminArticle(token: string, id: string) {
    return apiFetch<void>(`/admin/articles/${id}`, {
        method: 'DELETE',
        headers: createAuthHeaders(token),
    })
}
