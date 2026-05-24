import { Injectable, Logger } from '@nestjs/common'
import { InjectRepository } from '@nestjs/typeorm'
import { Repository } from 'typeorm'

import { hashPassword } from '../../common/utils/password'
import { ArticleEntity } from '../entities/article.entity'
import { ArticleLikeEntity } from '../entities/article-like.entity'
import { AuthTokenEntity } from '../entities/auth-token.entity'
import { UserEntity } from '../entities/user.entity'
import { seedArticles, seedLikes, seedUsers } from './seed-data'

export interface SeedOptions {
    force?: boolean
}

export interface SeedResult {
    seeded: boolean
    message: string
}

@Injectable()
export class SeedService {
    private readonly logger = new Logger(SeedService.name)

    constructor(
        @InjectRepository(UserEntity)
        private readonly usersRepository: Repository<UserEntity>,
        @InjectRepository(ArticleEntity)
        private readonly articlesRepository: Repository<ArticleEntity>,
        @InjectRepository(ArticleLikeEntity)
        private readonly articleLikesRepository: Repository<ArticleLikeEntity>,
        @InjectRepository(AuthTokenEntity)
        private readonly authTokensRepository: Repository<AuthTokenEntity>,
    ) {}

    async run(options: SeedOptions = {}): Promise<SeedResult> {
        if (options.force) {
            await this.clearDatabase()
            await this.seedUsers()
            await this.seedArticles()
            await this.seedLikes()

            this.logger.log('База данных успешно предзаполнена')

            return {
                seeded: true,
                message: 'Данные успешно добавлены',
            }
        }

        const usersCount = await this.usersRepository.count()

        if (usersCount === 0) {
            await this.seedUsers()
            await this.seedArticles()
            await this.seedLikes()

            this.logger.log('База данных успешно предзаполнена')

            return {
                seeded: true,
                message: 'Данные успешно добавлены',
            }
        }

        const addedUsers = await this.seedMissingUsers()

        if (addedUsers > 0) {
            this.logger.log(
                `Добавлены отсутствующие пользователи из seed: ${addedUsers}`,
            )

            return {
                seeded: true,
                message: `Добавлено пользователей: ${addedUsers}`,
            }
        }

        return {
            seeded: false,
            message:
                'База уже содержит данные. Используйте --force для перезаписи.',
        }
    }

    private async clearDatabase(): Promise<void> {
        await this.authTokensRepository.clear()
        await this.articleLikesRepository.clear()
        await this.articlesRepository.clear()
        await this.usersRepository.clear()
    }

    private async seedUsers(): Promise<void> {
        for (const user of seedUsers) {
            await this.saveSeedUser(user)
        }
    }

    private async seedMissingUsers(): Promise<number> {
        let added = 0

        for (const user of seedUsers) {
            const existing = await this.usersRepository.findOneBy({
                email: user.email,
            })

            if (existing) {
                continue
            }

            await this.saveSeedUser(user)
            added++
        }

        return added
    }

    private async saveSeedUser(
        user: (typeof seedUsers)[number],
    ): Promise<void> {
        await this.usersRepository.save({
            id: user.id,
            email: user.email,
            name: user.name,
            role: user.role,
            passwordHash: await hashPassword(user.password),
        })
    }

    private async seedArticles(): Promise<void> {
        await this.articlesRepository.save(seedArticles)
    }

    private async seedLikes(): Promise<void> {
        await this.articleLikesRepository.save(seedLikes)
    }
}
