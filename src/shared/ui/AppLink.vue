<script setup lang="ts">
import { RouterLink } from 'vue-router'

defineProps<{
    to: string
}>()
</script>

<template>
    <RouterLink
        class="link"
        :to="to">
        <slot />
    </RouterLink>
</template>

<style scoped>
.link {
    color: #2563eb;
    transition: color 0.15s ease;
}

.link:hover {
    color: #1d4ed8;
}

.link.router-link-active {
    font-weight: 600;
}
</style>
