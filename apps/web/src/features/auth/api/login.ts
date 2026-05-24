import { apiFetch } from '@/shared/api'

import type { LoginCredentials, LoginResponse } from '../model/types'

export function login(credentials: LoginCredentials) {
    return apiFetch<LoginResponse>('/auth/login', {
        method: 'POST',
        body: JSON.stringify(credentials),
    })
}
