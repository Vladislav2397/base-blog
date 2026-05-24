import type { ArticlesListParamsDto } from '@base-blog/contracts'

export function parseArticlesListQuery(input: {
    page?: string
    limit?: string
    category?: string
    tag?: string
    tags?: string | string[]
    search?: string
}): ArticlesListParamsDto {
    const tags =
        input.tags === undefined
            ? undefined
            : (Array.isArray(input.tags) ? input.tags : [input.tags])
                  .flatMap(value => value.split(','))
                  .map(value => value.trim())
                  .filter(Boolean)

    return {
        page: input.page ? Number(input.page) : undefined,
        limit: input.limit ? Number(input.limit) : undefined,
        category: input.category || undefined,
        tag: input.tag || undefined,
        tags: tags?.length ? tags : undefined,
        search: input.search?.trim() || undefined,
    }
}
