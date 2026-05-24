import { Module } from '@nestjs/common'
import { TypeOrmModule } from '@nestjs/typeorm'

import { AuthModule } from '../auth/auth.module'
import { ArticleEntity } from '../database/entities/article.entity'
import { ArticleLikeEntity } from '../database/entities/article-like.entity'
import { ArticlesController } from './articles.controller'
import { ArticlesService } from './articles.service'

@Module({
    imports: [
        AuthModule,
        TypeOrmModule.forFeature([ArticleEntity, ArticleLikeEntity]),
    ],
    controllers: [ArticlesController],
    providers: [ArticlesService],
    exports: [ArticlesService],
})
export class ArticlesModule {}
