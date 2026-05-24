import { Test, TestingModule } from '@nestjs/testing'
import { getRepositoryToken } from '@nestjs/typeorm'
import type { Repository } from 'typeorm'

import type { ArticlePreviewDto } from '@base-blog/contracts'
import { ArticlesService } from '../articles/articles.service'
import { UserEntity } from '../database/entities/user.entity'
import { AdminService } from './admin.service'

const user1: UserEntity = {
    id: 'user-1',
    email: 'user@example.com',
    name: 'User',
    role: 'user',
    passwordHash: 'hash',
}

const user2: UserEntity = {
    id: 'admin-1',
    email: 'admin@example.com',
    name: 'Admin',
    role: 'admin',
    passwordHash: 'hash',
}

describe('AdminService', () => {
    let service: AdminService
    let usersRepository: jest.Mocked<Pick<Repository<UserEntity>, 'find'>>
    let articlesService: jest.Mocked<
        Pick<ArticlesService, 'findAllForAdmin' | 'update' | 'findLikedByUser'>
    >

    beforeEach(async () => {
        usersRepository = {
            find: jest.fn(),
        }

        articlesService = {
            findAllForAdmin: jest.fn(),
            update: jest.fn(),
            findLikedByUser: jest.fn(),
        }

        const module: TestingModule = await Test.createTestingModule({
            providers: [
                AdminService,
                {
                    provide: getRepositoryToken(UserEntity),
                    useValue: usersRepository,
                },
                {
                    provide: ArticlesService,
                    useValue: articlesService,
                },
            ],
        }).compile()

        service = module.get(AdminService)
    })

    it('findAllUsersWithLikedArticles returns users with liked articles', async () => {
        const likedArticles: ArticlePreviewDto[] = [
            {
                id: '1',
                title: 'Article 1',
                excerpt: 'Excerpt',
                category: 'Новости',
                tags: [],
                likesCount: 1,
                publishedAt: '2026-05-20',
            },
        ]

        usersRepository.find.mockResolvedValue([user1, user2])
        articlesService.findLikedByUser
            .mockResolvedValueOnce(likedArticles)
            .mockResolvedValueOnce([])

        const result = await service.findAllUsersWithLikedArticles()

        expect(result.total).toBe(2)
        expect(result.items[0].likedArticles).toEqual(likedArticles)
        expect(result.items[1].likedArticles).toEqual([])
        expect(result.items[0].email).toBe('user@example.com')
        expect(result.items[1].role).toBe('admin')
    })
})
