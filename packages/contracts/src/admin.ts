import type { ArticlePreviewDto } from './article'
import type { UserDto } from './user'

export interface AdminUserWithLikedArticlesDto extends UserDto {
    likedArticles: ArticlePreviewDto[]
}

export interface AdminUsersListResponseDto {
    items: AdminUserWithLikedArticlesDto[]
    total: number
}
