<script setup lang="ts">
withDefaults(
    defineProps<{
        type?: 'button' | 'submit' | 'reset'
        variant?: 'primary' | 'ghost' | 'danger'
        disabled?: boolean
        loading?: boolean
    }>(),
    {
        type: 'button',
        variant: 'primary',
    },
)
</script>

<template>
    <button
        class="button"
        :class="[`button--${variant}`]"
        :type="type"
        :disabled="disabled || loading">
        <span v-if="loading">Загрузка...</span>
        <slot v-else />
    </button>
</template>

<style scoped>
.button {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-height: 2.5rem;
    padding: 0.625rem 1rem;
    border: 1px solid transparent;
    border-radius: 0.375rem;
    font: inherit;
    font-weight: 500;
    cursor: pointer;
    transition:
        background-color 0.15s ease,
        border-color 0.15s ease,
        color 0.15s ease;
}

.button--primary {
    color: #fff;
    background: #2563eb;
}

.button--primary:hover:not(:disabled) {
    background: #1d4ed8;
}

.button--ghost {
    color: #374151;
    background: #fff;
    border-color: #d1d5db;
}

.button--ghost:hover:not(:disabled) {
    background: #f9fafb;
}

.button--danger {
    color: #fff;
    background: #dc2626;
}

.button--danger:hover:not(:disabled) {
    background: #b91c1c;
}

.button:disabled {
    opacity: 0.6;
    cursor: not-allowed;
}
</style>
