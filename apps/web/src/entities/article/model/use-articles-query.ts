import { useQuery } from '@tanstack/vue-query'

import { fetchArticles } from '../api/articles-api'
import type { ArticlesListParams } from '../api/articles.types'
import { articleQueryKeys } from './article-query-keys'

export function useArticlesQuery(params?: ArticlesListParams) {
    return useQuery({
        queryKey: articleQueryKeys.list(params),
        queryFn: () => fetchArticles(params),
    })
}
