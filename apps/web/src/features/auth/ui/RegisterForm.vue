<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'

import { AppButton, AppInput } from '@/shared/ui'

import { useAuthStore } from '../model/auth-store'
import { validateRegisterForm } from '../model/validate-register'
import type { RegisterFieldErrors } from '../model/validate-register'

const router = useRouter()
const authStore = useAuthStore()

const form = reactive({
    email: '',
    password: '',
    name: '',
})

const fieldErrors = ref<RegisterFieldErrors>({})

async function handleSubmit() {
    authStore.clearError()
    fieldErrors.value = validateRegisterForm(form)

    if (Object.keys(fieldErrors.value).length > 0) {
        return
    }

    try {
        await authStore.register({
            email: form.email.trim(),
            password: form.password,
            name: form.name.trim() || undefined,
        })
        await router.push('/profile')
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
            v-model="form.name"
            label="Имя"
            name="name"
            type="text"
            autocomplete="name"
            placeholder="Как к вам обращаться"
            :error="fieldErrors.name"
            :disabled="authStore.isLoading" />

        <AppInput
            v-model="form.email"
            label="Email"
            name="email"
            type="email"
            autocomplete="email"
            placeholder="you@example.com"
            :error="fieldErrors.email"
            :disabled="authStore.isLoading" />

        <AppInput
            v-model="form.password"
            label="Пароль"
            name="password"
            type="password"
            autocomplete="new-password"
            placeholder="Минимум 6 символов"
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
            Зарегистрироваться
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
