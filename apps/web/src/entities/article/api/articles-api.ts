import { apiFetch, createAuthHeaders } from '@/shared/api'
import type { Article, ArticlePreview } from '@/shared/types'

import type { ArticlesListParams, ArticlesListResponse } from './articles.types'

function buildArticlesQuery(params?: ArticlesListParams): string {
    const search = new URLSearchParams()

    if (params?.page) {
        search.set('page', String(params.page))
    }

    if (params?.limit) {
        search.set('limit', String(params.limit))
    }

    if (params?.category) {
        search.set('category', params.category)
    }

    if (params?.tag) {
        search.set('tag', params.tag)
    }

    const query = search.toString()

    return query ? `?${query}` : ''
}

export function fetchArticles(params?: ArticlesListParams) {
    return apiFetch<ArticlesListResponse>(`/articles${buildArticlesQuery(params)}`)
}

export function fetchArticle(id: string) {
    return apiFetch<Article>(`/articles/${id}`)
}

export function fetchLikedArticles(token: string) {
    return apiFetch<ArticlePreview[]>('/articles/liked', {
        headers: createAuthHeaders(token),
    })
}

export function likeArticle(articleId: string, token: string) {
    return apiFetch<ArticlePreview>(`/articles/${articleId}/like`, {
        method: 'POST',
        headers: createAuthHeaders(token),
    })
}
