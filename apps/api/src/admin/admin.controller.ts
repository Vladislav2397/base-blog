import {
    Body,
    Controller,
    Delete,
    Get,
    HttpCode,
    Param,
    Patch,
    Post,
    Query,
    UseGuards,
} from '@nestjs/common'

import type { CreateArticleDto, UpdateArticleDto } from '@base-blog/contracts'
import { AdminGuard } from '../common/guards/admin.guard'
import { parseArticlesListQuery } from '../common/utils/articles-list-query'
import { AdminService } from './admin.service'

@Controller('admin')
@UseGuards(AdminGuard)
export class AdminController {
    constructor(private readonly adminService: AdminService) {}

    @Get('articles')
    findAllArticles(
        @Query('category') category?: string,
        @Query('tag') tag?: string,
        @Query('tags') tags?: string | string[],
        @Query('search') search?: string,
    ) {
        return this.adminService.findAllArticles(
            parseArticlesListQuery({ category, tag, tags, search }),
        )
    }

    @Post('articles')
    createArticle(@Body() body: CreateArticleDto) {
        return this.adminService.createArticle(body)
    }

    @Patch('articles/:id')
    updateArticle(@Param('id') id: string, @Body() body: UpdateArticleDto) {
        return this.adminService.updateArticle(id, body)
    }

    @Delete('articles/:id')
    @HttpCode(204)
    deleteArticle(@Param('id') id: string) {
        return this.adminService.deleteArticle(id)
    }

    @Get('tags')
    findAllTags() {
        return this.adminService.findAllTags()
    }

    @Get('categories')
    findAllCategories() {
        return this.adminService.findAllCategories()
    }

    @Get('users')
    findAllUsers() {
        return this.adminService.findAllUsersWithLikedArticles()
    }
}
