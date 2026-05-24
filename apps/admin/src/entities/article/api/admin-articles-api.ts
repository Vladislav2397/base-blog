import { apiFetch, createAuthHeaders } from '@/shared/api'
import { buildArticlesQuery } from '@/shared/lib/build-articles-query'
import type {
    ArticleDto,
    ArticlesListParamsDto,
    ArticlesListResponseDto,
    CreateArticleDto,
    UpdateArticleDto,
} from '@/shared/types'

export function fetchAdminArticles(
    token: string,
    params?: ArticlesListParamsDto,
) {
    return apiFetch<ArticlesListResponseDto>(
        `/admin/articles${buildArticlesQuery(params)}`,
        {
            headers: createAuthHeaders(token),
        },
    )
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
