import type { Article, ArticlePreview } from '@/shared/types'

export interface ArticlesListParams {
    page?: number
    limit?: number
    category?: string
    tag?: string
}

export interface ArticlesListResponse {
    items: ArticlePreview[]
    total: number
    page: number
    limit: number
    totalPages: number
}

export type { Article, ArticlePreview }
