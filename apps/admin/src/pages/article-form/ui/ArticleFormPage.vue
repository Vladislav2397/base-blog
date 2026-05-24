<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import {
    useArticleQuery,
    useCreateArticleMutation,
    useUpdateArticleMutation,
} from '@/entities/article'
import { TagPicker, useAdminTagsQuery } from '@/entities/tag'
import type { CreateArticleDto } from '@/shared/types'
import { AppButton, AppInput, RichEditor } from '@/shared/ui'

function isHtmlContentEmpty(html: string): boolean {
    return html.replace(/<[^>]+>/g, '').trim().length === 0
}

const route = useRoute()
const router = useRouter()

const isEditMode = computed(() => route.name === 'article-edit')
const articleId = computed(() =>
    isEditMode.value ? String(route.params.id) : undefined,
)

const { data: article, isPending: isLoadingArticle } =
    useArticleQuery(articleId)
const createMutation = useCreateArticleMutation()
const updateMutation = useUpdateArticleMutation()
const {
    data: tagsData,
    isPending: isTagsLoading,
    isError: isTagsError,
} = useAdminTagsQuery()

const form = reactive({
    title: '',
    excerpt: '',
    content: '',
    category: '',
    tags: [] as string[],
    publishedAt: new Date().toISOString().slice(0, 10),
})

const formError = ref<string | null>(null)

watch(
    article,
    value => {
        if (!value) {
            return
        }

        form.title = value.title
        form.excerpt = value.excerpt
        form.content = value.content
        form.category = value.category
        form.tags = [...value.tags]
        form.publishedAt = value.publishedAt
    },
    { immediate: true },
)

const isSaving = computed(
    () => createMutation.isPending.value || updateMutation.isPending.value,
)

function buildPayload(): CreateArticleDto {
    return {
        title: form.title.trim(),
        excerpt: form.excerpt.trim(),
        content: form.content.trim(),
        category: form.category.trim(),
        tags: form.tags.map(tag => tag.trim()).filter(Boolean),
        publishedAt: form.publishedAt.trim(),
    }
}

function validate(): boolean {
    if (!form.title.trim()) {
        formError.value = 'Укажите заголовок'
        return false
    }

    if (!form.excerpt.trim()) {
        formError.value = 'Укажите краткое описание'
        return false
    }

    if (isHtmlContentEmpty(form.content)) {
        formError.value = 'Укажите содержимое'
        return false
    }

    if (!form.category.trim()) {
        formError.value = 'Укажите категорию'
        return false
    }

    if (!form.publishedAt.trim()) {
        formError.value = 'Укажите дату публикации'
        return false
    }

    formError.value = null
    return true
}

async function handleSubmit() {
    if (!validate()) {
        return
    }

    const payload = buildPayload()

    try {
        if (isEditMode.value && articleId.value) {
            await updateMutation.mutateAsync({
                id: articleId.value,
                data: payload,
            })
        } else {
            await createMutation.mutateAsync(payload)
        }

        await router.push({ name: 'articles' })
    } catch (cause) {
        formError.value =
            cause instanceof Error ? cause.message : 'Не удалось сохранить'
    }
}

function handleCancel() {
    void router.push({ name: 'articles' })
}
</script>

<template>
    <section>
        <h1 class="title">
            {{ isEditMode ? 'Редактирование статьи' : 'Новая статья' }}
        </h1>

        <p
            v-if="isEditMode && isLoadingArticle"
            class="status">
            Загрузка статьи...
        </p>

        <form
            v-else
            class="form"
            @submit.prevent="handleSubmit">
            <AppInput
                v-model="form.title"
                label="Заголовок"
                name="title" />
            <AppInput
                v-model="form.excerpt"
                label="Краткое описание"
                name="excerpt" />
            <RichEditor
                v-model="form.content"
                label="Содержимое статьи"
                placeholder="Введите текст статьи..." />
            <AppInput
                v-model="form.category"
                label="Категория"
                name="category" />
            <TagPicker
                v-model="form.tags"
                :available-tags="tagsData?.items ?? []"
                :loading="isTagsLoading"
                :disabled="isSaving" />
            <p
                v-if="isTagsError"
                class="form-error">
                Не удалось загрузить список тегов
            </p>
            <AppInput
                v-model="form.publishedAt"
                label="Дата публикации"
                name="publishedAt"
                type="date" />

            <p
                v-if="formError"
                class="form-error"
                role="alert">
                {{ formError }}
            </p>

            <div class="actions">
                <AppButton
                    type="submit"
                    :loading="isSaving">
                    {{ isEditMode ? 'Сохранить' : 'Создать' }}
                </AppButton>
                <AppButton
                    variant="ghost"
                    type="button"
                    @click="handleCancel">
                    Отмена
                </AppButton>
            </div>
        </form>
    </section>
</template>

<style scoped>
.title {
    margin: 0 0 1.5rem;
    font-size: 1.75rem;
}

.status {
    color: #6b7280;
}

.form {
    display: flex;
    flex-direction: column;
    gap: 1rem;
    max-width: 52rem;
    padding: 1.5rem;
    background: #fff;
    border-radius: 0.5rem;
    box-shadow: 0 1px 3px rgb(0 0 0 / 10%);
}

.form-error {
    margin: 0;
    font-size: 0.875rem;
    color: #dc2626;
}

.actions {
    display: flex;
    gap: 0.75rem;
    margin-top: 0.5rem;
}
</style>
