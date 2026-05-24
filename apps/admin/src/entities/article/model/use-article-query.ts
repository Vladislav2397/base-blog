import { useQuery } from '@tanstack/vue-query'
import type { MaybeRefOrGetter } from 'vue'
import { computed, toValue } from 'vue'

import { fetchArticle } from '../api/admin-articles-api'
import { adminArticleQueryKeys } from './admin-article-query-keys'

export function useArticleQuery(id: MaybeRefOrGetter<string | undefined>) {
    const articleId = computed(() => toValue(id))

    return useQuery({
        queryKey: computed(() =>
            articleId.value
                ? adminArticleQueryKeys.detail(articleId.value)
                : ['admin-articles', 'detail', 'empty'],
        ),
        queryFn: () => fetchArticle(articleId.value!),
        enabled: computed(() => Boolean(articleId.value)),
    })
}
