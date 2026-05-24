import { useQuery } from '@tanstack/vue-query'
import { type MaybeRefOrGetter, computed, toValue } from 'vue'

import { fetchArticle } from '../api/articles-api'
import { articleQueryKeys } from './article-query-keys'

export function useArticleQuery(articleId: MaybeRefOrGetter<string>) {
    return useQuery({
        queryKey: computed(() => articleQueryKeys.detail(toValue(articleId))),
        queryFn: () => fetchArticle(toValue(articleId)),
        enabled: computed(() => Boolean(toValue(articleId))),
    })
}
