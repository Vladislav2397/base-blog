import type { ArticlesListParamsDto } from '@base-blog/contracts'

export function buildArticlesQuery(params?: ArticlesListParamsDto): string {
    const search = new URLSearchParams()

    if (params?.category) {
        search.set('category', params.category)
    }

    if (params?.tag) {
        search.set('tag', params.tag)
    }

    for (const tag of params?.tags ?? []) {
        search.append('tags', tag)
    }

    if (params?.search) {
        search.set('search', params.search)
    }

    const query = search.toString()

    return query ? `?${query}` : ''
}
