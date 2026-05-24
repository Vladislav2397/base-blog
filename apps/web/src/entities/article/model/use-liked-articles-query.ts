import { useQuery } from '@tanstack/vue-query'
import { type MaybeRefOrGetter, computed, toValue } from 'vue'

import { fetchLikedArticles } from '../api/articles-api'
import { articleQueryKeys } from './article-query-keys'

export function useLikedArticlesQuery(token: MaybeRefOrGetter<string | null>) {
    return useQuery({
        queryKey: articleQueryKeys.liked(),
        queryFn: () => fetchLikedArticles(toValue(token)!),
        enabled: computed(() => Boolean(toValue(token))),
    })
}
