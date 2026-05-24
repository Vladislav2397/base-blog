import { Injectable, NotFoundException } from '@nestjs/common'
import { InjectRepository } from '@nestjs/typeorm'
import { In, Repository } from 'typeorm'

import type { Article, ArticlePreview } from '../common/types'
import { ArticleEntity } from '../database/entities/article.entity'
import { ArticleLikeEntity } from '../database/entities/article-like.entity'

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
    constructor(
        @InjectRepository(ArticleEntity)
        private readonly articlesRepository: Repository<ArticleEntity>,
        @InjectRepository(ArticleLikeEntity)
        private readonly articleLikesRepository: Repository<ArticleLikeEntity>,
    ) {}

    async findAll(query: ArticlesListQuery): Promise<ArticlesListResponse> {
        const page = Math.max(1, query.page ?? 1)
        const limit = Math.min(50, Math.max(1, query.limit ?? 10))

        let articles = await this.articlesRepository.find({
            order: { publishedAt: 'DESC' },
        })

        if (query.category) {
            articles = articles.filter((article) => article.category === query.category)
        }

        if (query.tag) {
            articles = articles.filter((article) => article.tags.includes(query.tag!))
        }

        const total = articles.length
        const totalPages = Math.max(1, Math.ceil(total / limit))
        const offset = (page - 1) * limit
        const items = articles.slice(offset, offset + limit).map((article) => this.toPreview(article))

        return {
            items,
            total,
            page,
            limit,
            totalPages,
        }
    }

    async findOne(id: string): Promise<Article> {
        const article = await this.articlesRepository.findOneBy({ id })

        if (!article) {
            throw new NotFoundException('Статья не найдена')
        }

        return this.toArticle(article)
    }

    async like(articleId: string, userId: string): Promise<ArticlePreview> {
        const article = await this.articlesRepository.findOneBy({ id: articleId })

        if (!article) {
            throw new NotFoundException('Статья не найдена')
        }

        const existingLike = await this.articleLikesRepository.findOneBy({
            userId,
            articleId,
        })

        if (!existingLike) {
            await this.articleLikesRepository.save({ userId, articleId })
            await this.articlesRepository.increment({ id: articleId }, 'likesCount', 1)
            article.likesCount += 1
        }

        return this.toPreview(article)
    }

    async findLikedByUser(userId: string): Promise<ArticlePreview[]> {
        const likes = await this.articleLikesRepository.find({
            where: { userId },
        })

        if (likes.length === 0) {
            return []
        }

        const articleIds = likes.map((like) => like.articleId)
        const articles = await this.articlesRepository.find({
            where: { id: In(articleIds) },
            order: { publishedAt: 'DESC' },
        })

        return articles.map((article) => this.toPreview(article))
    }

    private toArticle(article: ArticleEntity): Article {
        return {
            id: article.id,
            title: article.title,
            excerpt: article.excerpt,
            content: article.content,
            category: article.category,
            tags: article.tags,
            likesCount: article.likesCount,
            publishedAt: article.publishedAt,
        }
    }

    private toPreview(article: ArticleEntity): ArticlePreview {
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
