import type { ArticlesListParamsDto } from '@base-blog/contracts'

export interface AdminArticlesFilters {
    search: string
    category: string
    tags: string[]
}

export function createEmptyAdminArticlesFilters(): AdminArticlesFilters {
    return {
        search: '',
        category: '',
        tags: [],
    }
}

export function hasActiveAdminArticlesFilters(
    filters: AdminArticlesFilters,
): boolean {
    return Boolean(
        filters.search.trim() ||
            filters.category ||
            filters.tags.length > 0,
    )
}

export function toArticlesListParams(
    filters: AdminArticlesFilters,
): ArticlesListParamsDto {
    const params: ArticlesListParamsDto = {}

    const search = filters.search.trim()

    if (search) {
        params.search = search
    }

    if (filters.category) {
        params.category = filters.category
    }

    if (filters.tags.length > 0) {
        params.tags = filters.tags
    }

    return params
}
