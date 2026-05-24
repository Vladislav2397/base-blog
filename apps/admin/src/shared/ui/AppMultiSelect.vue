<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(
    defineProps<{
        modelValue: string[]
        options: string[]
        label: string
        name: string
        disabled?: boolean
        loading?: boolean
        emptyText?: string
    }>(),
    {
        emptyText: 'Нет доступных вариантов',
    },
)

const emit = defineEmits<{
    'update:modelValue': [value: string[]]
}>()

const hasOptions = computed(() => props.options.length > 0)

function isSelected(option: string) {
    return props.modelValue.includes(option)
}

function toggleOption(option: string) {
    if (props.disabled) {
        return
    }

    if (isSelected(option)) {
        emit(
            'update:modelValue',
            props.modelValue.filter(item => item !== option),
        )
        return
    }

    emit('update:modelValue', [...props.modelValue, option])
}
</script>

<template>
    <div class="field">
        <span class="label">{{ label }}</span>

        <p
            v-if="loading"
            class="hint">
            Загрузка...
        </p>

        <div
            v-else-if="hasOptions"
            class="listbox"
            role="listbox"
            :aria-label="label"
            :aria-multiselectable="true">
            <label
                v-for="option in options"
                :key="option"
                class="option"
                :class="{ 'option--selected': isSelected(option) }">
                <input
                    type="checkbox"
                    class="checkbox"
                    :name="name"
                    :value="option"
                    :checked="isSelected(option)"
                    :disabled="disabled"
                    @change="toggleOption(option)" />
                <span class="option-label">{{ option }}</span>
            </label>
        </div>

        <p
            v-else
            class="hint">
            {{ emptyText }}
        </p>
    </div>
</template>

<style scoped>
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

.hint {
    margin: 0;
    font-size: 0.8125rem;
    color: #6b7280;
}

.listbox {
    display: flex;
    flex-direction: column;
    gap: 0.125rem;
    max-height: 8.5rem;
    padding: 0.375rem;
    overflow-y: auto;
    border: 1px solid #d1d5db;
    border-radius: 0.375rem;
    background: #fff;
}

.option {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.375rem 0.5rem;
    border-radius: 0.25rem;
    font-size: 0.875rem;
    color: #374151;
    cursor: pointer;
    user-select: none;
}

.option:hover:not(:has(.checkbox:disabled)) {
    background: #f3f4f6;
}

.option--selected {
    background: #eff6ff;
}

.checkbox {
    flex-shrink: 0;
    margin: 0;
    accent-color: #2563eb;
    cursor: pointer;
}

.checkbox:disabled {
    cursor: not-allowed;
}

.option-label {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}
</style>
