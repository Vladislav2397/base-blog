<script setup lang="ts">
import { AppHeader } from '@/widgets/header'
import { AppFooter } from '@/widgets/footer'
import { AppContainer } from '@/shared/ui'
</script>

<template>
    <div class="layout">
        <AppHeader />
        <main class="main">
            <AppContainer>
                <slot />
            </AppContainer>
        </main>
        <AppFooter />
    </div>
</template>

<style scoped>
.layout {
    display: flex;
    flex-direction: column;
    min-height: 100vh;
}

.main {
    flex: 1;
    padding: 2rem 0;
}
</style>
