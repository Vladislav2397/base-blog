import { apiFetch } from '@/shared/api'

import type { AuthResponseDto, RegisterCredentialsDto } from '../model/types'

export function register(credentials: RegisterCredentialsDto) {
    return apiFetch<AuthResponseDto>('/auth/register', {
        method: 'POST',
        body: JSON.stringify(credentials),
    })
}
