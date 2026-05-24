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
import { ArticlesService } from './articles.service'
import type { ArticlesListParamsDto } from '@base-blog/contracts'

@Controller('articles')
export class ArticlesController {
    constructor(private readonly articlesService: ArticlesService) {}

    @Get()
    findAll(
        @Query('page') page?: string,
        @Query('limit') limit?: string,
        @Query('category') category?: string,
        @Query('tag') tag?: string,
    ) {
        const query: ArticlesListParamsDto = {
            page: page ? Number(page) : undefined,
            limit: limit ? Number(limit) : undefined,
            category: category || undefined,
            tag: tag || undefined,
        }

        return this.articlesService.findAll(query)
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
