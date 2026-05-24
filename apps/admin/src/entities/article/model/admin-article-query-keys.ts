export const adminArticleQueryKeys = {
    all: ['admin-articles'] as const,
    lists: () => [...adminArticleQueryKeys.all, 'list'] as const,
    list: () => [...adminArticleQueryKeys.lists()] as const,
    details: () => [...adminArticleQueryKeys.all, 'detail'] as const,
    detail: (id: string) => [...adminArticleQueryKeys.details(), id] as const,
}
