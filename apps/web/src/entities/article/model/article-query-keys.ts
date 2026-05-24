import type { ArticlesListParamsDto } from '../api/articles.types'

export const articleQueryKeys = {
    all: ['articles'] as const,
    lists: () => [...articleQueryKeys.all, 'list'] as const,
    list: (params?: ArticlesListParamsDto) =>
        [...articleQueryKeys.lists(), params ?? {}] as const,
    details: () => [...articleQueryKeys.all, 'detail'] as const,
    detail: (id: string) => [...articleQueryKeys.details(), id] as const,
    liked: () => [...articleQueryKeys.all, 'liked'] as const,
}
