<script setup lang="ts">
import { computed } from 'vue'
import { RouterView, useRoute } from 'vue-router'

import { AdminLayout } from '@/widgets/admin-layout'

const route = useRoute()

const useLayout = computed(() => route.meta.requiresAdmin === true)
</script>

<template>
    <AdminLayout v-if="useLayout">
        <RouterView />
    </AdminLayout>
    <RouterView v-else />
</template>
