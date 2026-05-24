export const tagQueryKeys = {
    all: ['admin-tags'] as const,
    list: () => [...tagQueryKeys.all, 'list'] as const,
}
