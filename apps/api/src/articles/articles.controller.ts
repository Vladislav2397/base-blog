import {
    Controller,
    Get,
    Param,
    Post,
    Query,
    Req,
    UseGuards,
} from '@nestjs/common'
import type { Request } from 'express'

import { AuthGuard } from '../common/guards/auth.guard'
import { parseArticlesListQuery } from '../common/utils/articles-list-query'
import { ArticlesService } from './articles.service'

@Controller('articles')
export class ArticlesController {
    constructor(private readonly articlesService: ArticlesService) {}

    @Get()
    findAll(
        @Query('page') page?: string,
        @Query('limit') limit?: string,
        @Query('category') category?: string,
        @Query('tag') tag?: string,
        @Query('tags') tags?: string | string[],
        @Query('search') search?: string,
    ) {
        return this.articlesService.findAll(
            parseArticlesListQuery({
                page,
                limit,
                category,
                tag,
                tags,
                search,
            }),
        )
    }

    @Get('liked')
    @UseGuards(AuthGuard)
    findLiked(@Req() request: Request) {
        return this.articlesService.findLikedByUser(request.user!.id)
    }

    @Get(':id')
    findOne(@Param('id') id: string) {
        return this.articlesService.findOne(id)
    }

    @Post(':id/like')
    @UseGuards(AuthGuard)
    toggleLike(@Param('id') id: string, @Req() request: Request) {
        return this.articlesService.toggleLike(id, request.user!.id)
    }
}
