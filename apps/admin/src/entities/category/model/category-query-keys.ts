export const categoryQueryKeys = {
    all: ['admin-categories'] as const,
    list: () => [...categoryQueryKeys.all, 'list'] as const,
}
