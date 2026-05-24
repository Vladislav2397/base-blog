import { Module } from '@nestjs/common'
import { TypeOrmModule } from '@nestjs/typeorm'

import { ArticleEntity } from '../entities/article.entity'
import { ArticleLikeEntity } from '../entities/article-like.entity'
import { AuthTokenEntity } from '../entities/auth-token.entity'
import { UserEntity } from '../entities/user.entity'
import { DatabaseBootstrapService } from './database-bootstrap.service'
import { SeedService } from './seed.service'

@Module({
    imports: [
        TypeOrmModule.forFeature([
            UserEntity,
            ArticleEntity,
            ArticleLikeEntity,
            AuthTokenEntity,
        ]),
    ],
    providers: [SeedService, DatabaseBootstrapService],
    exports: [SeedService, TypeOrmModule],
})
export class SeedModule {}
