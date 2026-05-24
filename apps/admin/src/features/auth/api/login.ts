import { apiFetch } from '@/shared/api'
import type { AuthResponseDto, LoginCredentialsDto } from '@/shared/types'

export function login(credentials: LoginCredentialsDto) {
    return apiFetch<AuthResponseDto>('/auth/login', {
        method: 'POST',
        body: JSON.stringify(credentials),
    })
}
