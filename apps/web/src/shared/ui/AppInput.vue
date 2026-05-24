<script setup lang="ts">
defineProps<{
    modelValue: string
    label: string
    type?: string
    name: string
    autocomplete?: string
    placeholder?: string
    error?: string
    disabled?: boolean
}>()

const emit = defineEmits<{
    'update:modelValue': [value: string]
}>()
</script>

<template>
    <label class="field">
        <span class="label">{{ label }}</span>
        <input
            class="input"
            :class="{ 'input--error': error }"
            :type="type ?? 'text'"
            :name="name"
            :autocomplete="autocomplete"
            :placeholder="placeholder"
            :disabled="disabled"
            :value="modelValue"
            @input="
                emit(
                    'update:modelValue',
                    ($event.target as HTMLInputElement).value,
                )
            " />
        <span
            v-if="error"
            class="error">
            {{ error }}
        </span>
    </label>
</template>

<style scoped>
.field {
    display: flex;
    flex-direction: column;
    gap: 0.375rem;
}

.label {
    font-size: 0.875rem;
    font-weight: 500;
    color: #374151;
}

.input {
    width: 100%;
    padding: 0.625rem 0.75rem;
    border: 1px solid #d1d5db;
    border-radius: 0.375rem;
    font: inherit;
    color: #111827;
    background: #fff;
    transition: border-color 0.15s ease;
}

.input:focus {
    outline: none;
    border-color: #2563eb;
    box-shadow: 0 0 0 3px rgb(37 99 235 / 10%);
}

.input--error {
    border-color: #dc2626;
}

.input:disabled {
    background: #f3f4f6;
    cursor: not-allowed;
}

.error {
    font-size: 0.8125rem;
    color: #dc2626;
}
</style>
