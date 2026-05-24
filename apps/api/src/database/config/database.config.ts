import { mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'

import type { TypeOrmModuleOptions } from '@nestjs/typeorm'

import { ArticleEntity } from '../entities/article.entity'
import { ArticleLikeEntity } from '../entities/article-like.entity'
import { AuthTokenEntity } from '../entities/auth-token.entity'
import { UserEntity } from '../entities/user.entity'

export function getDatabasePath(): string {
    return (
        process.env.DATABASE_PATH ??
        join(process.cwd(), 'data', 'baseblog.sqlite')
    )
}

export function buildTypeOrmConfig(): TypeOrmModuleOptions {
    const database = getDatabasePath()

    if (database !== ':memory:') {
        mkdirSync(dirname(database), { recursive: true })
    }

    return {
        type: 'better-sqlite3',
        database,
        entities: [
            UserEntity,
            ArticleEntity,
            ArticleLikeEntity,
            AuthTokenEntity,
        ],
        synchronize: true,
    }
}
