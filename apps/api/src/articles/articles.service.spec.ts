import { NotFoundException } from '@nestjs/common'
import { Test, TestingModule } from '@nestjs/testing'
import { getRepositoryToken } from '@nestjs/typeorm'
import type { Repository } from 'typeorm'

import { ArticleEntity } from '../database/entities/article.entity'
import { ArticleLikeEntity } from '../database/entities/article-like.entity'
import { ArticlesService } from './articles.service'

const article1: ArticleEntity = {
    id: '1',
    title: 'Article 1',
    excerpt: 'Excerpt 1',
    content: 'Content 1',
    category: 'Новости',
    tags: ['baseblog'],
    publishedAt: '2026-05-20',
}

const article2: ArticleEntity = {
    id: '2',
    title: 'Article 2',
    excerpt: 'Excerpt 2',
    content: 'Content 2',
    category: 'Разработка',
    tags: ['fsd', 'frontend'],
    publishedAt: '2026-05-22',
}

const article3: ArticleEntity = {
    id: '3',
    title: 'Article 3',
    excerpt: 'Excerpt 3',
    content: 'Content 3',
    category: 'Функции',
    tags: ['likes'],
    publishedAt: '2026-05-24',
}

function createQueryBuilderMock(rows: { articleId: string; count: string }[]) {
    return {
        select: jest.fn().mockReturnThis(),
        addSelect: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        groupBy: jest.fn().mockReturnThis(),
        getRawMany: jest.fn().mockResolvedValue(rows),
    }
}

describe('ArticlesService', () => {
    let service: ArticlesService
    let articlesRepository: jest.Mocked<
        Pick<
            Repository<ArticleEntity>,
            'find' | 'findOneBy' | 'save' | 'delete'
        >
    >
    let articleLikesRepository: jest.Mocked<
        Pick<
            Repository<ArticleLikeEntity>,
            | 'findOneBy'
            | 'save'
            | 'countBy'
            | 'find'
            | 'createQueryBuilder'
            | 'delete'
        >
    >

    beforeEach(async () => {
        articlesRepository = {
            find: jest.fn(),
            findOneBy: jest.fn(),
            save: jest.fn(),
            delete: jest.fn(),
        }

        articleLikesRepository = {
            findOneBy: jest.fn(),
            save: jest.fn(),
            delete: jest.fn(),
            countBy: jest.fn(),
            find: jest.fn(),
            createQueryBuilder: jest.fn(),
        }

        const module: TestingModule = await Test.createTestingModule({
            providers: [
                ArticlesService,
                {
                    provide: getRepositoryToken(ArticleEntity),
                    useValue: articlesRepository,
                },
                {
                    provide: getRepositoryToken(ArticleLikeEntity),
                    useValue: articleLikesRepository,
                },
            ],
        }).compile()

        service = module.get(ArticlesService)
    })

    describe('findAll', () => {
        beforeEach(() => {
            articlesRepository.find.mockResolvedValue([
                article3,
                article2,
                article1,
            ])
            articleLikesRepository.createQueryBuilder.mockReturnValue(
                createQueryBuilderMock([
                    { articleId: '1', count: '2' },
                    { articleId: '2', count: '1' },
                ]),
            )
        })

        it('returns items with likesCount from article_likes', async () => {
            const result = await service.findAll({})

            expect(result.total).toBe(3)
            expect(result.items).toHaveLength(3)

            const first = result.items.find(item => item.id === '1')
            expect(first?.likesCount).toBe(2)
        })

        it('filters by category', async () => {
            const result = await service.findAll({ category: 'Новости' })

            expect(result.total).toBe(1)
            expect(result.items[0]?.id).toBe('1')
        })

        it('filters by tag', async () => {
            const result = await service.findAll({ tag: 'fsd' })

            expect(result.total).toBe(1)
            expect(result.items[0]?.id).toBe('2')
        })

        it('paginates results', async () => {
            const result = await service.findAll({ page: 2, limit: 1 })

            expect(result.page).toBe(2)
            expect(result.limit).toBe(1)
            expect(result.totalPages).toBe(3)
            expect(result.items).toHaveLength(1)
            expect(result.items[0]?.id).toBe('2')
        })

        it('filters by search in title', async () => {
            const result = await service.findAll({ search: 'article 3' })

            expect(result.total).toBe(1)
            expect(result.items[0]?.id).toBe('3')
        })

        it('filters by search in id', async () => {
            const result = await service.findAll({ search: '2' })

            expect(result.total).toBe(1)
            expect(result.items[0]?.id).toBe('2')
        })

        it('filters by multiple tags', async () => {
            const result = await service.findAll({
                tags: ['fsd', 'likes'],
            })

            expect(result.total).toBe(2)
            expect(result.items.map(item => item.id).sort()).toEqual(['2', '3'])
        })
    })

    describe('findOne', () => {
        it('returns article with content and likesCount', async () => {
            articlesRepository.findOneBy.mockResolvedValue(article1)
            articleLikesRepository.countBy.mockResolvedValue(2)

            const result = await service.findOne('1')

            expect(result.content).toBe('Content 1')
            expect(result.likesCount).toBe(2)
        })

        it('throws NotFoundException for missing article', async () => {
            articlesRepository.findOneBy.mockResolvedValue(null)

            await expect(service.findOne('missing')).rejects.toBeInstanceOf(
                NotFoundException,
            )
        })
    })

    describe('toggleLike', () => {
        it('saves like and returns likedByMe true', async () => {
            articlesRepository.findOneBy.mockResolvedValue(article3)
            articleLikesRepository.findOneBy.mockResolvedValue(null)
            articleLikesRepository.save.mockResolvedValue({})
            articleLikesRepository.countBy.mockResolvedValue(1)

            const result = await service.toggleLike('3', 'user-1')

            expect(articleLikesRepository.save).toHaveBeenCalledWith({
                userId: 'user-1',
                articleId: '3',
            })
            expect(result.likesCount).toBe(1)
            expect(result.likedByMe).toBe(true)
        })

        it('removes like when already liked', async () => {
            articlesRepository.findOneBy.mockResolvedValue(article1)
            articleLikesRepository.findOneBy.mockResolvedValue({
                id: 'like-1',
                userId: 'user-1',
                articleId: '1',
            })
            articleLikesRepository.delete.mockResolvedValue({ affected: 1 })
            articleLikesRepository.countBy.mockResolvedValue(0)

            const result = await service.toggleLike('1', 'user-1')

            expect(articleLikesRepository.save).not.toHaveBeenCalled()
            expect(articleLikesRepository.delete).toHaveBeenCalledWith({
                userId: 'user-1',
                articleId: '1',
            })
            expect(result.likesCount).toBe(0)
            expect(result.likedByMe).toBe(false)
        })
    })

    describe('findAllTags', () => {
        it('returns unique sorted tags from all articles', async () => {
            articlesRepository.find.mockResolvedValue([
                { tags: ['fsd', 'frontend'] },
                { tags: ['baseblog', 'mvp'] },
                { tags: ['fsd', 'likes', 'auth'] },
            ])

            const result = await service.findAllTags()

            expect(result.items).toEqual([
                'auth',
                'baseblog',
                'frontend',
                'fsd',
                'likes',
                'mvp',
            ])
        })

        it('returns empty list when there are no articles', async () => {
            articlesRepository.find.mockResolvedValue([])

            const result = await service.findAllTags()

            expect(result.items).toEqual([])
        })
    })

    describe('findAllCategories', () => {
        it('returns unique sorted categories', async () => {
            articlesRepository.find.mockResolvedValue([
                { category: 'Разработка' },
                { category: 'Новости' },
                { category: 'Разработка' },
            ])

            const result = await service.findAllCategories()

            expect(result.items).toEqual(['Новости', 'Разработка'])
        })
    })

    describe('findAllForAdmin', () => {
        beforeEach(() => {
            articlesRepository.find.mockResolvedValue([
                article1,
                article2,
                article3,
            ])
            articleLikesRepository.createQueryBuilder.mockReturnValue(
                createQueryBuilderMock([
                    { articleId: '1', count: '1' },
                    { articleId: '2', count: '2' },
                    { articleId: '3', count: '0' },
                ]),
            )
        })

        it('returns all articles without pagination', async () => {
            const result = await service.findAllForAdmin()

            expect(result.items).toHaveLength(3)
            expect(result.total).toBe(3)
            expect(result.page).toBe(1)
            expect(result.totalPages).toBe(1)
        })

        it('applies filters for admin list', async () => {
            const result = await service.findAllForAdmin({
                category: 'Новости',
                search: '1',
            })

            expect(result.items).toHaveLength(1)
            expect(result.items[0]?.id).toBe('1')
        })
    })

    describe('create', () => {
        it('creates article and returns ArticleDto', async () => {
            articlesRepository.save.mockImplementation(async article => article)

            const result = await service.create({
                title: 'New article',
                excerpt: 'Excerpt',
                content: '<p>Content</p>',
                category: 'Новости',
                tags: ['tag'],
                publishedAt: '2026-05-25',
            })

            expect(articlesRepository.save).toHaveBeenCalledWith(
                expect.objectContaining({
                    title: 'New article',
                    category: 'Новости',
                }),
            )
            expect(result.title).toBe('New article')
            expect(result.likesCount).toBe(0)
        })
    })

    describe('remove', () => {
        it('deletes article and its likes', async () => {
            articlesRepository.findOneBy.mockResolvedValue(article1)
            articleLikesRepository.delete.mockResolvedValue({ affected: 1 })
            articlesRepository.delete.mockResolvedValue({ affected: 1 })

            await service.remove('1')

            expect(articleLikesRepository.delete).toHaveBeenCalledWith({
                articleId: '1',
            })
            expect(articlesRepository.delete).toHaveBeenCalledWith({ id: '1' })
        })

        it('throws NotFoundException when article is missing', async () => {
            articlesRepository.findOneBy.mockResolvedValue(null)

            await expect(service.remove('missing')).rejects.toThrow(
                NotFoundException,
            )
        })
    })

    describe('update', () => {
        it('updates article fields and returns ArticleDto', async () => {
            articlesRepository.findOneBy.mockResolvedValue({ ...article1 })
            articlesRepository.save.mockImplementation(async article => article)
            articleLikesRepository.countBy.mockResolvedValue(2)

            const result = await service.update('1', {
                title: 'Updated title',
                content: '<p>Updated</p>',
            })

            expect(articlesRepository.save).toHaveBeenCalledWith(
                expect.objectContaining({
                    title: 'Updated title',
                    content: '<p>Updated</p>',
                }),
            )
            expect(result.title).toBe('Updated title')
            expect(result.content).toBe('<p>Updated</p>')
            expect(result.likesCount).toBe(2)
        })

        it('throws NotFoundException when article is missing', async () => {
            articlesRepository.findOneBy.mockResolvedValue(null)

            await expect(
                service.update('missing', { title: 'New' }),
            ).rejects.toThrow(NotFoundException)
        })
    })

    describe('findLikedByUser', () => {
        it('returns liked articles with likesCount', async () => {
            articleLikesRepository.find.mockResolvedValue([
                { id: 'l1', userId: 'user-1', articleId: '1' },
                { id: 'l2', userId: 'user-1', articleId: '2' },
            ])
            articlesRepository.find.mockResolvedValue([article2, article1])
            articleLikesRepository.createQueryBuilder.mockReturnValue(
                createQueryBuilderMock([
                    { articleId: '1', count: '1' },
                    { articleId: '2', count: '1' },
                ]),
            )

            const result = await service.findLikedByUser('user-1')

            expect(result).toHaveLength(2)
            expect(result[0]?.id).toBe('2')
            expect(result.every(item => item.likesCount === 1)).toBe(true)
        })

        it('returns empty array when user has no likes', async () => {
            articleLikesRepository.find.mockResolvedValue([])

            const result = await service.findLikedByUser('user-1')

            expect(result).toEqual([])
        })
    })
})
