import { Injectable, NotFoundException } from '@nestjs/common'
import { InjectRepository } from '@nestjs/typeorm'
import { randomUUID } from 'node:crypto'
import { In, Repository } from 'typeorm'

import type {
    ArticleCategoriesListResponseDto,
    ArticleDto,
    ArticleLikeResponseDto,
    ArticlePreviewDto,
    ArticlesListParamsDto,
    ArticlesListResponseDto,
    ArticleTagsListResponseDto,
    CreateArticleDto,
    UpdateArticleDto,
} from '@base-blog/contracts'
import { ArticleEntity } from '../database/entities/article.entity'
import { ArticleLikeEntity } from '../database/entities/article-like.entity'

@Injectable()
export class ArticlesService {
    constructor(
        @InjectRepository(ArticleEntity)
        private readonly articlesRepository: Repository<ArticleEntity>,
        @InjectRepository(ArticleLikeEntity)
        private readonly articleLikesRepository: Repository<ArticleLikeEntity>,
    ) {}

    async findAll(
        query: ArticlesListParamsDto,
    ): Promise<ArticlesListResponseDto> {
        const page = Math.max(1, query.page ?? 1)
        const limit = Math.min(50, Math.max(1, query.limit ?? 10))

        const allArticles = await this.articlesRepository.find({
            order: { publishedAt: 'DESC' },
        })
        const articles = this.applyArticleFilters(allArticles, query)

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

    async findOne(id: string): Promise<ArticleDto> {
        const article = await this.articlesRepository.findOneBy({ id })

        if (!article) {
            throw new NotFoundException('Статья не найдена')
        }

        const likesCount = await this.getLikesCount(id)

        return this.toArticle(article, likesCount)
    }

    async toggleLike(
        articleId: string,
        userId: string,
    ): Promise<ArticleLikeResponseDto> {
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

        let likedByMe: boolean

        if (existingLike) {
            await this.articleLikesRepository.delete({ userId, articleId })
            likedByMe = false
        } else {
            await this.articleLikesRepository.save({ userId, articleId })
            likedByMe = true
        }

        const likesCount = await this.getLikesCount(articleId)

        return {
            ...this.toPreview(article, likesCount),
            likedByMe,
        }
    }

    async findAllForAdmin(
        query: ArticlesListParamsDto = {},
    ): Promise<ArticlesListResponseDto> {
        const allArticles = await this.articlesRepository.find({
            order: { publishedAt: 'DESC' },
        })
        const articles = this.applyArticleFilters(allArticles, query)
        const likesCounts = await this.getLikesCounts(
            articles.map(article => article.id),
        )
        const items = articles.map(article =>
            this.toPreview(article, likesCounts.get(article.id) ?? 0),
        )

        return {
            items,
            total: articles.length,
            page: 1,
            limit: articles.length || 1,
            totalPages: 1,
        }
    }

    async findAllCategories(): Promise<ArticleCategoriesListResponseDto> {
        const articles = await this.articlesRepository.find({
            select: { category: true },
        })
        const categorySet = new Set<string>()

        for (const article of articles) {
            const normalized = article.category.trim()

            if (normalized) {
                categorySet.add(normalized)
            }
        }

        return {
            items: Array.from(categorySet).sort((a, b) =>
                a.localeCompare(b, 'ru'),
            ),
        }
    }

    async findAllTags(): Promise<ArticleTagsListResponseDto> {
        const articles = await this.articlesRepository.find({
            select: { tags: true },
        })
        const tagSet = new Set<string>()

        for (const article of articles) {
            for (const tag of article.tags) {
                const normalized = tag.trim()

                if (normalized) {
                    tagSet.add(normalized)
                }
            }
        }

        return {
            items: Array.from(tagSet).sort((a, b) =>
                a.localeCompare(b, 'ru'),
            ),
        }
    }

    async create(data: CreateArticleDto): Promise<ArticleDto> {
        const article = await this.articlesRepository.save({
            id: randomUUID(),
            title: data.title,
            excerpt: data.excerpt,
            content: data.content,
            category: data.category,
            tags: data.tags,
            publishedAt: data.publishedAt,
        })

        return this.toArticle(article, 0)
    }

    async remove(id: string): Promise<void> {
        const article = await this.articlesRepository.findOneBy({ id })

        if (!article) {
            throw new NotFoundException('Статья не найдена')
        }

        await this.articleLikesRepository.delete({ articleId: id })
        await this.articlesRepository.delete({ id })
    }

    async update(id: string, data: UpdateArticleDto): Promise<ArticleDto> {
        const article = await this.articlesRepository.findOneBy({ id })

        if (!article) {
            throw new NotFoundException('Статья не найдена')
        }

        if (data.title !== undefined) {
            article.title = data.title
        }

        if (data.excerpt !== undefined) {
            article.excerpt = data.excerpt
        }

        if (data.content !== undefined) {
            article.content = data.content
        }

        if (data.category !== undefined) {
            article.category = data.category
        }

        if (data.tags !== undefined) {
            article.tags = data.tags
        }

        if (data.publishedAt !== undefined) {
            article.publishedAt = data.publishedAt
        }

        await this.articlesRepository.save(article)

        const likesCount = await this.getLikesCount(id)

        return this.toArticle(article, likesCount)
    }

    async findLikedByUser(userId: string): Promise<ArticlePreviewDto[]> {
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

    private applyArticleFilters(
        articles: ArticleEntity[],
        query: ArticlesListParamsDto,
    ): ArticleEntity[] {
        let result = articles

        if (query.category) {
            result = result.filter(
                article => article.category === query.category,
            )
        }

        const tagFilters = [
            ...(query.tag ? [query.tag] : []),
            ...(query.tags ?? []),
        ]

        if (tagFilters.length > 0) {
            result = result.filter(article =>
                tagFilters.some(tag => article.tags.includes(tag)),
            )
        }

        const search = query.search?.trim().toLowerCase()

        if (search) {
            result = result.filter(
                article =>
                    article.id.toLowerCase().includes(search) ||
                    article.title.toLowerCase().includes(search),
            )
        }

        return result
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

    private toArticle(article: ArticleEntity, likesCount: number): ArticleDto {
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
    ): ArticlePreviewDto {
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
