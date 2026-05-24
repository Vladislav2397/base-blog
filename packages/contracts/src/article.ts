export interface ArticlePreviewDto {
    id: string
    title: string
    excerpt: string
    category: string
    tags: string[]
    likesCount: number
    publishedAt: string
}

export interface ArticleDto extends ArticlePreviewDto {
    content: string
    likedByMe?: boolean
}

export interface ArticleLikeResponseDto extends ArticlePreviewDto {
    likedByMe: boolean
}

export interface ArticlesListParamsDto {
    page?: number
    limit?: number
    category?: string
    /** Один тег (публичный список) */
    tag?: string
    /** Несколько тегов — статья подходит, если содержит хотя бы один */
    tags?: string[]
    /** Подстрока в заголовке или id */
    search?: string
}

export interface ArticleCategoriesListResponseDto {
    items: string[]
}

export interface ArticlesListResponseDto {
    items: ArticlePreviewDto[]
    total: number
    page: number
    limit: number
    totalPages: number
}

export interface ArticleTagsListResponseDto {
    items: string[]
}

export interface CreateArticleDto {
    title: string
    excerpt: string
    content: string
    category: string
    tags: string[]
    publishedAt: string
}

export interface UpdateArticleDto {
    title?: string
    excerpt?: string
    content?: string
    category?: string
    tags?: string[]
    publishedAt?: string
}
