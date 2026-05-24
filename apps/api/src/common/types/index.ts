export type UserRole = 'user' | 'admin'

export interface User {
    id: string
    email: string
    name: string
    role: UserRole
    password: string
}

export interface UserPublic {
    id: string
    email: string
    name: string
    role: UserRole
}

export interface Article {
    id: string
    title: string
    excerpt: string
    content: string
    category: string
    tags: string[]
    likesCount: number
    publishedAt: string
}

export interface ArticlePreview {
    id: string
    title: string
    excerpt: string
    category: string
    tags: string[]
    likesCount: number
    publishedAt: string
}
