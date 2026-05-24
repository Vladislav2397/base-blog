import type { ArticlesListParamsDto } from '@base-blog/contracts'

export const adminArticleQueryKeys = {
    all: ['admin-articles'] as const,
    lists: () => [...adminArticleQueryKeys.all, 'list'] as const,
    list: (params?: ArticlesListParamsDto) =>
        [...adminArticleQueryKeys.lists(), params ?? {}] as const,
    details: () => [...adminArticleQueryKeys.all, 'detail'] as const,
    detail: (id: string) => [...adminArticleQueryKeys.details(), id] as const,
}
