import { Injectable, NotFoundException } from '@nestjs/common'

import {
    articleLikes,
    mockArticles,
    userLikedArticles,
} from '../common/mock/mock-store'
import type { Article, ArticlePreview } from '../common/types'

export interface ArticlesListQuery {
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

@Injectable()
export class ArticlesService {
    findAll(query: ArticlesListQuery): ArticlesListResponse {
        const page = Math.max(1, query.page ?? 1)
        const limit = Math.min(50, Math.max(1, query.limit ?? 10))

        let items = [...mockArticles]

        if (query.category) {
            items = items.filter((article) => article.category === query.category)
        }

        if (query.tag) {
            items = items.filter((article) => article.tags.includes(query.tag!))
        }

        const total = items.length
        const totalPages = Math.max(1, Math.ceil(total / limit))
        const offset = (page - 1) * limit
        const slice = items.slice(offset, offset + limit).map((article) => this.toPreview(article))

        return {
            items: slice,
            total,
            page,
            limit,
            totalPages,
        }
    }

    findOne(id: string): Article {
        const article = mockArticles.find((item) => item.id === id)

        if (!article) {
            throw new NotFoundException('Статья не найдена')
        }

        return { ...article }
    }

    like(articleId: string, userId: string): ArticlePreview {
        const article = mockArticles.find((item) => item.id === articleId)

        if (!article) {
            throw new NotFoundException('Статья не найдена')
        }

        const likedBy = articleLikes.get(articleId) ?? new Set<string>()

        if (!likedBy.has(userId)) {
            likedBy.add(userId)
            articleLikes.set(articleId, likedBy)
            article.likesCount += 1

            const userLikes = userLikedArticles.get(userId) ?? new Set<string>()
            userLikes.add(articleId)
            userLikedArticles.set(userId, userLikes)
        }

        return this.toPreview(article)
    }

    findLikedByUser(userId: string): ArticlePreview[] {
        const likedIds = userLikedArticles.get(userId) ?? new Set<string>()

        return mockArticles
            .filter((article) => likedIds.has(article.id))
            .map((article) => this.toPreview(article))
    }

    private toPreview(article: Article): ArticlePreview {
        return {
            id: article.id,
            title: article.title,
            excerpt: article.excerpt,
            category: article.category,
            tags: article.tags,
            likesCount: article.likesCount,
            publishedAt: article.publishedAt,
        }
    }
}
