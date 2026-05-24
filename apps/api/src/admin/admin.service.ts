import { Injectable } from '@nestjs/common'
import { InjectRepository } from '@nestjs/typeorm'
import { Repository } from 'typeorm'

import type {
    AdminUsersListResponseDto,
    AdminUserWithLikedArticlesDto,
    ArticleCategoriesListResponseDto,
    ArticlesListParamsDto,
    ArticlesListResponseDto,
    ArticleDto,
    ArticleTagsListResponseDto,
    CreateArticleDto,
    UpdateArticleDto,
} from '@base-blog/contracts'
import { ArticlesService } from '../articles/articles.service'
import { toPublicUser } from '../common/utils/user.mapper'
import { UserEntity } from '../database/entities/user.entity'

@Injectable()
export class AdminService {
    constructor(
        @InjectRepository(UserEntity)
        private readonly usersRepository: Repository<UserEntity>,
        private readonly articlesService: ArticlesService,
    ) {}

    findAllArticles(
        query: ArticlesListParamsDto = {},
    ): Promise<ArticlesListResponseDto> {
        return this.articlesService.findAllForAdmin(query)
    }

    findAllTags(): Promise<ArticleTagsListResponseDto> {
        return this.articlesService.findAllTags()
    }

    findAllCategories(): Promise<ArticleCategoriesListResponseDto> {
        return this.articlesService.findAllCategories()
    }

    createArticle(data: CreateArticleDto): Promise<ArticleDto> {
        return this.articlesService.create(data)
    }

    updateArticle(id: string, data: UpdateArticleDto): Promise<ArticleDto> {
        return this.articlesService.update(id, data)
    }

    deleteArticle(id: string): Promise<void> {
        return this.articlesService.remove(id)
    }

    async findAllUsersWithLikedArticles(): Promise<AdminUsersListResponseDto> {
        const users = await this.usersRepository.find({
            order: { email: 'ASC' },
        })

        const items: AdminUserWithLikedArticlesDto[] = []

        for (const user of users) {
            const likedArticles = await this.articlesService.findLikedByUser(
                user.id,
            )

            items.push({
                ...toPublicUser(user),
                likedArticles,
            })
        }

        return {
            items,
            total: items.length,
        }
    }
}
