<script setup lang="ts">
import { useRouter } from 'vue-router'

import {
    useAdminArticlesQuery,
    useDeleteArticleMutation,
} from '@/entities/article'
import { AppButton } from '@/shared/ui'

const router = useRouter()
const { data, isPending, isError, error } = useAdminArticlesQuery()
const deleteMutation = useDeleteArticleMutation()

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
            Статей пока нет
        </p>

        <div
            v-else
            class="table-wrap">
            <table class="table">
                <thead>
                    <tr>
                        <th>Заголовок</th>
                        <th>Категория</th>
                        <th>Дата</th>
                        <th>Лайки</th>
                        <th />
                    </tr>
                </thead>
                <tbody>
                    <tr
                        v-for="article in data.items"
                        :key="article.id">
                        <td>{{ article.title }}</td>
                        <td>{{ article.category }}</td>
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
    </section>
</template>

<style scoped>
.header {
    display: flex;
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

.table-wrap {
    overflow-x: auto;
    background: #fff;
    border-radius: 0.5rem;
    box-shadow: 0 1px 3px rgb(0 0 0 / 10%);
}

.table {
    width: 100%;
    border-collapse: collapse;
}

th,
td {
    padding: 0.875rem 1rem;
    text-align: left;
    border-bottom: 1px solid #e5e7eb;
}

th {
    font-size: 0.8125rem;
    font-weight: 600;
    color: #6b7280;
    background: #f9fafb;
}

.actions {
    display: flex;
    gap: 0.5rem;
    white-space: nowrap;
}
</style>
