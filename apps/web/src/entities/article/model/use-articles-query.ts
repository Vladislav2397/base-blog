import { useQuery } from '@tanstack/vue-query'

import { fetchArticles } from '../api/articles-api'
import type { ArticlesListParamsDto } from '../api/articles.types'
import { articleQueryKeys } from './article-query-keys'

export function useArticlesQuery(params?: ArticlesListParamsDto) {
    return useQuery({
        queryKey: articleQueryKeys.list(params),
        queryFn: () => fetchArticles(params),
    })
}
