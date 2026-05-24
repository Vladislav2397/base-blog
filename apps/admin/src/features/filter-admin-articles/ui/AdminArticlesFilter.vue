<script setup lang="ts">
import { computed } from 'vue'

import { useAdminCategoriesQuery } from '@/entities/category'
import { useAdminTagsQuery } from '@/entities/tag'
import { AppButton, AppInput, AppMultiSelect } from '@/shared/ui'

import { hasActiveAdminArticlesFilters } from '../model/admin-articles-filters'

const search = defineModel<string>('search', { required: true })
const category = defineModel<string>('category', { required: true })
const tags = defineModel<string[]>('tags', { required: true })

defineProps<{
    disabled?: boolean
}>()

const emit = defineEmits<{
    reset: []
}>()

const { data: categoriesData, isPending: isCategoriesLoading } =
    useAdminCategoriesQuery()
const {
    data: tagsData,
    isPending: isTagsLoading,
    isError: isTagsError,
} = useAdminTagsQuery()

const categories = computed(() => categoriesData.value?.items ?? [])
const availableTags = computed(() => tagsData.value?.items ?? [])

const showReset = computed(() =>
    hasActiveAdminArticlesFilters({
        search: search.value,
        category: category.value,
        tags: tags.value,
    }),
)

function resetFilters() {
    emit('reset')
}
</script>

<template>
    <div
        class="filters"
        aria-label="Фильтры статей">
        <div class="filters-grid">
            <AppInput
                v-model="search"
                label="Поиск"
                name="articleSearch"
                placeholder="Заголовок или id"
                :disabled="disabled" />

            <label class="field">
                <span class="label">Категория</span>
                <select
                    v-model="category"
                    class="select"
                    name="articleCategory"
                    :disabled="disabled || isCategoriesLoading">
                    <option value="">Все категории</option>
                    <option
                        v-for="item in categories"
                        :key="item"
                        :value="item">
                        {{ item }}
                    </option>
                </select>
            </label>

            <AppMultiSelect
                v-model="tags"
                label="Теги"
                name="articleTags"
                :options="availableTags"
                :loading="isTagsLoading"
                :disabled="disabled || isTagsError"
                empty-text="Тегов пока нет" />
        </div>

        <p class="filters-hint">Несколько тегов — статья подходит, если есть любой из выбранных</p>

        <div
            v-if="showReset"
            class="actions">
            <AppButton
                type="button"
                variant="ghost"
                :disabled="disabled"
                @click="resetFilters">
                Сбросить фильтры
            </AppButton>
        </div>
    </div>
</template>

<style scoped>
.filters {
    margin-bottom: 1.5rem;
    padding: 1rem;
    background: #fff;
    border-radius: 0.5rem;
    box-shadow: 0 1px 3px rgb(0 0 0 / 10%);
}

.filters-grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 1rem;
    align-items: start;
}

.filters-hint {
    margin: 0.75rem 0 0;
    font-size: 0.8125rem;
    color: #6b7280;
}

.field {
    display: flex;
    flex-direction: column;
    gap: 0.375rem;
    min-width: 0;
}

.label {
    font-size: 0.875rem;
    font-weight: 500;
    color: #374151;
}

.select {
    width: 100%;
    padding: 0.625rem 0.75rem;
    border: 1px solid #d1d5db;
    border-radius: 0.375rem;
    font: inherit;
    color: #111827;
    background: #fff;
}

.select:focus {
    outline: none;
    border-color: #2563eb;
    box-shadow: 0 0 0 3px rgb(37 99 235 / 10%);
}

.select:disabled {
    background: #f3f4f6;
    cursor: not-allowed;
}

.actions {
    display: flex;
    justify-content: flex-end;
    margin-top: 0.75rem;
    padding-top: 0.75rem;
    border-top: 1px solid #e5e7eb;
}

@media (max-width: 960px) {
    .filters-grid {
        grid-template-columns: 1fr;
    }
}
</style>
