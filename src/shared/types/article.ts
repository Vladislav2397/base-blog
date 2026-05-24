export interface ArticlePreview {
    id: string
    title: string
    excerpt: string
    category: string
    tags: string[]
    likesCount: number
    publishedAt: string
}

export interface Article extends ArticlePreview {
    content: string
}
