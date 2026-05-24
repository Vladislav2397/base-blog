import type { LoginCredentialsDto } from './types'

export type LoginFieldErrors = Partial<
    Record<keyof LoginCredentialsDto, string>
>

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function validateLoginForm(
    credentials: LoginCredentialsDto,
): LoginFieldErrors {
    const errors: LoginFieldErrors = {}

    if (!credentials.email.trim()) {
        errors.email = 'Введите email'
    } else if (!EMAIL_PATTERN.test(credentials.email)) {
        errors.email = 'Некорректный email'
    }

    if (!credentials.password) {
        errors.password = 'Введите пароль'
    } else if (credentials.password.length < 6) {
        errors.password = 'Минимум 6 символов'
    }

    return errors
}
