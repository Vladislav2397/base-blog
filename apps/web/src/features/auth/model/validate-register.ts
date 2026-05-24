import type { RegisterCredentialsDto } from './types'

import { validateLoginForm } from './validate-login'

export type RegisterFieldErrors = Partial<
    Record<keyof RegisterCredentialsDto, string>
>

export function validateRegisterForm(
    credentials: RegisterCredentialsDto,
): RegisterFieldErrors {
    const errors: RegisterFieldErrors = validateLoginForm(credentials)

    const name = credentials.name?.trim()

    if (name && name.length < 2) {
        errors.name = 'Имя должно быть не короче 2 символов'
    }

    return errors
}
