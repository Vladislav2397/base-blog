<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'

import {
    useAdminArticlesQuery,
    useDeleteArticleMutation,
} from '@/entities/article'
import {
    AdminArticlesFilter,
    hasActiveAdminArticlesFilters,
    toArticlesListParams,
    useAdminArticlesFiltersRoute,
} from '@/features/filter-admin-articles'
import { AppButton } from '@/shared/ui'

const router = useRouter()
const { search, category, tags, debouncedSearch, resetFilters } =
    useAdminArticlesFiltersRoute()

const listParams = computed(() =>
    toArticlesListParams({
        search: debouncedSearch.value ?? '',
        category: category.value ?? '',
        tags: tags.value,
    }),
)

const { data, isPending, isError, error, isFetching } =
    useAdminArticlesQuery(listParams)
const deleteMutation = useDeleteArticleMutation()

const hasActiveFilters = computed(() =>
    hasActiveAdminArticlesFilters({
        search: debouncedSearch.value ?? '',
        category: category.value ?? '',
        tags: tags.value,
    }),
)

async function handleDelete(id: string, title: string) {
    if (!confirm(`Удалить статью «${title}»?`)) {
        return
    }

    await deleteMutation.mutateAsync(id)
}

function goToCreate() {
    void router.push({ name: 'article-create' })
}

function goToEdit(id: string) {
    void router.push({ name: 'article-edit', params: { id } })
}
</script>

<template>
    <section>
        <div class="header">
            <div>
                <h1 class="title">Статьи</h1>
                <p class="subtitle">Управление публикациями блога</p>
            </div>
            <AppButton @click="goToCreate">Создать статью</AppButton>
        </div>

        <AdminArticlesFilter
            v-model:search="search"
            v-model:category="category"
            v-model:tags="tags"
            :disabled="isPending && !data"
            @reset="resetFilters" />

        <p
            v-if="isPending"
            class="status">
            Загрузка...
        </p>

        <p
            v-else-if="isError"
            class="status status--error">
            {{ error?.message ?? 'Не удалось загрузить статьи' }}
        </p>

        <p
            v-else-if="!data?.items.length"
            class="status">
            {{
                hasActiveFilters
                    ? 'По выбранным фильтрам ничего не найдено'
                    : 'Статей пока нет'
            }}
        </p>

        <template v-else>
            <p class="meta">
                Найдено: {{ data.total }}
                <span
                    v-if="isFetching"
                    class="meta-loading">
                    · обновление...
                </span>
            </p>

            <div class="table-wrap">
                <table class="table">
                    <colgroup>
                        <col class="col-article" />
                        <col class="col-date" />
                        <col class="col-likes" />
                        <col class="col-actions" />
                    </colgroup>
                    <thead>
                        <tr>
                            <th>Статья</th>
                            <th>Дата</th>
                            <th>Лайки</th>
                            <th />
                        </tr>
                    </thead>
                    <tbody>
                        <tr
                            v-for="article in data.items"
                            :key="article.id">
                            <td class="article-cell">
                                <div class="article-title">
                                    {{ article.title }}
                                </div>
                                <div class="article-meta">
                                    <span class="category">
                                        {{ article.category }}
                                    </span>
                                    <span
                                        v-for="tag in article.tags"
                                        :key="tag"
                                        class="tag">
                                        {{ tag }}
                                    </span>
                                </div>
                            </td>
                            <td>{{ article.publishedAt }}</td>
                            <td>{{ article.likesCount }}</td>
                            <td class="actions">
                                <AppButton
                                    variant="ghost"
                                    @click="goToEdit(article.id)">
                                    Изменить
                                </AppButton>
                                <AppButton
                                    variant="danger"
                                    :loading="deleteMutation.isPending.value"
                                    @click="
                                        handleDelete(article.id, article.title)
                                    ">
                                    Удалить
                                </AppButton>
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </template>
    </section>
</template>

<style scoped>
section {
    min-width: 0;
    max-width: 100%;
}

.header {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-start;
    justify-content: space-between;
    gap: 1rem;
    margin-bottom: 1.5rem;
}

.title {
    margin: 0 0 0.25rem;
    font-size: 1.75rem;
}

.subtitle {
    margin: 0;
    color: #6b7280;
}

.status {
    color: #6b7280;
}

.status--error {
    color: #dc2626;
}

.meta {
    margin: 0 0 0.75rem;
    font-size: 0.875rem;
    color: #6b7280;
}

.meta-loading {
    color: #9ca3af;
}

.table-wrap {
    max-width: 100%;
    overflow-x: auto;
    background: #fff;
    border-radius: 0.5rem;
    box-shadow: 0 1px 3px rgb(0 0 0 / 10%);
}

.table {
    width: 100%;
    min-width: 28rem;
    border-collapse: collapse;
    table-layout: fixed;
}

th,
td {
    padding: 0.875rem 1rem;
    text-align: left;
    border-bottom: 1px solid #e5e7eb;
    vertical-align: top;
}

th {
    font-size: 0.8125rem;
    font-weight: 600;
    color: #6b7280;
    background: #f9fafb;
}

.article-cell {
    min-width: 0;
}

.article-title {
    margin-bottom: 0.375rem;
    font-weight: 500;
    color: #111827;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.article-meta {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.375rem;
}

.category {
    font-size: 0.8125rem;
    color: #6b7280;
}

.tag {
    padding: 0.125rem 0.5rem;
    font-size: 0.75rem;
    color: #374151;
    background: #f3f4f6;
    border-radius: 9999px;
}

.actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.375rem;
}

.col-article {
    width: auto;
}

.col-date {
    width: 7rem;
}

.col-likes {
    width: 4rem;
}

.col-actions {
    width: 11rem;
}
</style>
