<script setup lang="ts"></script>

<template>
    <div class="container">
        <slot />
    </div>
</template>

<style scoped>
.container {
    width: 100%;
    max-width: 1100px;
    min-width: 0;
    margin: 0 auto;
    padding: 0 1rem;
}
</style>
