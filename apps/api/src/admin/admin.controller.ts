import {
    Body,
    Controller,
    Get,
    Param,
    Patch,
    UseGuards,
} from '@nestjs/common'

import type { UpdateArticleDto } from '@base-blog/contracts'
import { AdminGuard } from '../common/guards/admin.guard'
import { AdminService } from './admin.service'

@Controller('admin')
@UseGuards(AdminGuard)
export class AdminController {
    constructor(private readonly adminService: AdminService) {}

    @Get('articles')
    findAllArticles() {
        return this.adminService.findAllArticles()
    }

    @Patch('articles/:id')
    updateArticle(
        @Param('id') id: string,
        @Body() body: UpdateArticleDto,
    ) {
        return this.adminService.updateArticle(id, body)
    }

    @Get('users')
    findAllUsers() {
        return this.adminService.findAllUsersWithLikedArticles()
    }
}
