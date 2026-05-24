<script setup lang="ts">
import { computed, ref } from 'vue'

import { AppButton, AppInput } from '@/shared/ui'

const props = withDefaults(
    defineProps<{
        modelValue: string[]
        availableTags: string[]
        label?: string
        disabled?: boolean
        loading?: boolean
    }>(),
    {
        label: 'Теги',
    },
)

const emit = defineEmits<{
    'update:modelValue': [value: string[]]
}>()

const customTag = ref('')

const displayTags = computed(() => {
    const tags = new Set([...props.availableTags, ...props.modelValue])

    return Array.from(tags).sort((a, b) => a.localeCompare(b, 'ru'))
})

function isSelected(tag: string) {
    return props.modelValue.includes(tag)
}

function toggleTag(tag: string) {
    if (props.disabled) {
        return
    }

    if (isSelected(tag)) {
        emit(
            'update:modelValue',
            props.modelValue.filter(item => item !== tag),
        )
        return
    }

    emit('update:modelValue', [...props.modelValue, tag])
}

function addCustomTag() {
    const tag = customTag.value.trim()

    if (!tag || props.disabled) {
        return
    }

    if (!props.modelValue.includes(tag)) {
        emit('update:modelValue', [...props.modelValue, tag])
    }

    customTag.value = ''
}
</script>

<template>
    <div class="tag-picker">
        <span class="label">{{ label }}</span>

        <p
            v-if="loading"
            class="hint">
            Загрузка тегов...
        </p>

        <div
            v-else-if="displayTags.length"
            class="tags"
            role="listbox"
            aria-label="Теги статьи"
            :aria-multiselectable="true">
            <button
                v-for="tag in displayTags"
                :key="tag"
                type="button"
                class="tag"
                :class="{ 'tag--selected': isSelected(tag) }"
                :aria-selected="isSelected(tag)"
                :aria-label="
                    isSelected(tag) ? `Убрать тег ${tag}` : `Добавить тег ${tag}`
                "
                :disabled="disabled"
                @click="toggleTag(tag)">
                {{ tag }}
                <span
                    v-if="isSelected(tag)"
                    class="tag-remove"
                    aria-hidden="true">
                    ×
                </span>
            </button>
        </div>

        <p
            v-else
            class="hint">
            Пока нет тегов — добавьте свой ниже
        </p>

        <div class="custom">
            <AppInput
                v-model="customTag"
                label="Свой тег"
                name="customTag"
                placeholder="новый-тег"
                :disabled="disabled"
                @keyup.enter.prevent="addCustomTag" />
            <AppButton
                type="button"
                variant="ghost"
                :disabled="disabled || !customTag.trim()"
                @click="addCustomTag">
                Добавить
            </AppButton>
        </div>
    </div>
</template>

<style scoped>
.tag-picker {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
}

.label {
    font-size: 0.875rem;
    font-weight: 500;
    color: #374151;
}

.hint {
    margin: 0;
    font-size: 0.875rem;
    color: #6b7280;
}

.tags {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
}

.tag {
    display: inline-flex;
    align-items: center;
    gap: 0.25rem;
    padding: 0.375rem 0.75rem;
    border: 1px solid #d1d5db;
    border-radius: 9999px;
    font: inherit;
    font-size: 0.875rem;
    color: #374151;
    background: #fff;
    cursor: pointer;
    transition:
        background-color 0.15s ease,
        border-color 0.15s ease,
        color 0.15s ease;
}

.tag-remove {
    font-size: 1rem;
    line-height: 1;
    opacity: 0.85;
}

.tag:hover:not(:disabled) {
    border-color: #2563eb;
    color: #1d4ed8;
}

.tag--selected {
    color: #fff;
    background: #2563eb;
    border-color: #2563eb;
}

.tag:disabled {
    opacity: 0.6;
    cursor: not-allowed;
}

.custom {
    display: flex;
    align-items: flex-end;
    gap: 0.75rem;
}

.custom :deep(.field) {
    flex: 1;
}
</style>
