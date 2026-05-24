<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'

import { AppButton, AppInput } from '@/shared/ui'

import { useAuthStore } from '../model/auth-store'
import { validateLoginForm } from '../model/validate-login'
import type { LoginFieldErrors } from '../model/validate-login'

const router = useRouter()
const authStore = useAuthStore()

const form = reactive({
    email: '',
    password: '',
})

const fieldErrors = ref<LoginFieldErrors>({})

async function handleSubmit() {
    authStore.clearError()
    fieldErrors.value = validateLoginForm(form)

    if (Object.keys(fieldErrors.value).length > 0) {
        return
    }

    try {
        await authStore.login(form.email.trim(), form.password)
        await router.push({ name: 'articles' })
    } catch {
        // store already contains error message
    }
}
</script>

<template>
    <form
        class="form"
        novalidate
        @submit.prevent="handleSubmit">
        <AppInput
            v-model="form.email"
            label="Email"
            name="email"
            type="email"
            autocomplete="email"
            placeholder="admin@example.com"
            :error="fieldErrors.email"
            :disabled="authStore.isLoading" />

        <AppInput
            v-model="form.password"
            label="Пароль"
            name="password"
            type="password"
            autocomplete="current-password"
            placeholder="••••••••"
            :error="fieldErrors.password"
            :disabled="authStore.isLoading" />

        <p
            v-if="authStore.error"
            class="form-error"
            role="alert">
            {{ authStore.error }}
        </p>

        <AppButton
            type="submit"
            :loading="authStore.isLoading">
            Войти
        </AppButton>
    </form>
</template>

<style scoped>
.form {
    display: flex;
    flex-direction: column;
    gap: 1rem;
    max-width: 24rem;
}

.form-error {
    margin: 0;
    font-size: 0.875rem;
    color: #dc2626;
}
</style>
