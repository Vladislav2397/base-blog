<script setup lang="ts">
import { AppContainer } from '@/shared/ui'
import { APP_NAME } from '@/shared/config'
</script>

<template>
    <footer class="footer">
        <AppContainer>
            <p>&copy; {{ new Date().getFullYear() }} {{ APP_NAME }}</p>
        </AppContainer>
    </footer>
</template>

<style scoped>
.footer {
    margin-top: auto;
    padding: 1.5rem 0;
    border-top: 1px solid #e5e7eb;
    font-size: 0.875rem;
    color: #6b7280;
    background: #fff;
}

.footer p {
    margin: 0;
}
</style>
