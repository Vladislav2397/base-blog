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
            articles = articles.filter(
                article => article.category === query.category,
            )
        }

        if (query.tag) {
            articles = articles.filter(article =>
                article.tags.includes(query.tag!),
            )
        }

        const total = articles.length
        const totalPages = Math.max(1, Math.ceil(total / limit))
        const offset = (page - 1) * limit
        const slice = articles.slice(offset, offset + limit)
        const likesCounts = await this.getLikesCounts(
            slice.map(article => article.id),
        )
        const items = slice.map(article =>
            this.toPreview(article, likesCounts.get(article.id) ?? 0),
        )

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

        const likesCount = await this.getLikesCount(id)

        return this.toArticle(article, likesCount)
    }

    async like(articleId: string, userId: string): Promise<ArticlePreview> {
        const article = await this.articlesRepository.findOneBy({
            id: articleId,
        })

        if (!article) {
            throw new NotFoundException('Статья не найдена')
        }

        const existingLike = await this.articleLikesRepository.findOneBy({
            userId,
            articleId,
        })

        if (!existingLike) {
            await this.articleLikesRepository.save({ userId, articleId })
        }

        const likesCount = await this.getLikesCount(articleId)

        return this.toPreview(article, likesCount)
    }

    async findLikedByUser(userId: string): Promise<ArticlePreview[]> {
        const likes = await this.articleLikesRepository.find({
            where: { userId },
        })

        if (likes.length === 0) {
            return []
        }

        const articleIds = likes.map(like => like.articleId)
        const articles = await this.articlesRepository.find({
            where: { id: In(articleIds) },
            order: { publishedAt: 'DESC' },
        })
        const likesCounts = await this.getLikesCounts(articleIds)

        return articles.map(article =>
            this.toPreview(article, likesCounts.get(article.id) ?? 0),
        )
    }

    private async getLikesCount(articleId: string): Promise<number> {
        return this.articleLikesRepository.countBy({ articleId })
    }

    private async getLikesCounts(
        articleIds: string[],
    ): Promise<Map<string, number>> {
        const counts = new Map<string, number>()

        for (const articleId of articleIds) {
            counts.set(articleId, 0)
        }

        if (articleIds.length === 0) {
            return counts
        }

        const rows = await this.articleLikesRepository
            .createQueryBuilder('like')
            .select('like.articleId', 'articleId')
            .addSelect('COUNT(*)', 'count')
            .where('like.articleId IN (:...articleIds)', { articleIds })
            .groupBy('like.articleId')
            .getRawMany<{ articleId: string; count: string }>()

        for (const row of rows) {
            counts.set(row.articleId, Number(row.count))
        }

        return counts
    }

    private toArticle(article: ArticleEntity, likesCount: number): Article {
        return {
            id: article.id,
            title: article.title,
            excerpt: article.excerpt,
            content: article.content,
            category: article.category,
            tags: article.tags,
            likesCount,
            publishedAt: article.publishedAt,
        }
    }

    private toPreview(
        article: ArticleEntity,
        likesCount: number,
    ): ArticlePreview {
        return {
            id: article.id,
            title: article.title,
            excerpt: article.excerpt,
            category: article.category,
            tags: article.tags,
            likesCount,
            publishedAt: article.publishedAt,
        }
    }
}
