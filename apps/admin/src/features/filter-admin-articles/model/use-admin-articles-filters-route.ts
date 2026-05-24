import { refDebounced } from '@vueuse/core'
import { useRouteQuery } from '@vueuse/router'

import {
    parseTagsRouteQuery,
    serializeTagsRouteQuery,
} from './route-query-tags'

export function useAdminArticlesFiltersRoute() {
    const search = useRouteQuery<string>('search', '')
    const category = useRouteQuery<string>('category', '')
    const tags = useRouteQuery<string, string[]>('tags', '', {
        transform: {
            get: value => parseTagsRouteQuery(value),
            set: value => serializeTagsRouteQuery(value),
        },
    })

    const debouncedSearch = refDebounced(search, 300)

    function resetFilters() {
        search.value = ''
        category.value = ''
        tags.value = []
    }

    return {
        search,
        category,
        tags,
        debouncedSearch,
        resetFilters,
    }
}
