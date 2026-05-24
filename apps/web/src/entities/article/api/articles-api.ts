import { apiFetch, createAuthHeaders } from '@/shared/api'
import type {
    ArticleDto,
    ArticleLikeResponseDto,
    ArticlePreviewDto,
} from '@/shared/types'

import type {
    ArticlesListParamsDto,
    ArticlesListResponseDto,
} from './articles.types'

function buildArticlesQuery(params?: ArticlesListParamsDto): string {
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

export function fetchArticles(params?: ArticlesListParamsDto) {
    return apiFetch<ArticlesListResponseDto>(
        `/articles${buildArticlesQuery(params)}`,
    )
}

export function fetchArticle(id: string) {
    return apiFetch<ArticleDto>(`/articles/${id}`)
}

export function fetchLikedArticles(token: string) {
    return apiFetch<ArticlePreviewDto[]>('/articles/liked', {
        headers: createAuthHeaders(token),
    })
}

export function toggleArticleLike(articleId: string, token: string) {
    return apiFetch<ArticleLikeResponseDto>(`/articles/${articleId}/like`, {
        method: 'POST',
        headers: createAuthHeaders(token),
    })
}
