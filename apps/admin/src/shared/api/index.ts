import { API_BASE_URL } from '@/shared/config'

import { ApiError } from './errors'

export { ApiError } from './errors'

export function createAuthHeaders(
    token: string | null | undefined,
): HeadersInit {
    if (!token) {
        return {}
    }

    return {
        Authorization: `Bearer ${token}`,
    }
}

export async function apiFetch<T>(
    path: string,
    init?: RequestInit,
): Promise<T> {
    const response = await fetch(`${API_BASE_URL}${path}`, {
        ...init,
        headers: {
            'Content-Type': 'application/json',
            ...init?.headers,
        },
    })

    if (!response.ok) {
        let message = `API request failed: ${response.status}`

        try {
            const body = (await response.json()) as { message?: string }
            if (body.message) {
                message = body.message
            }
        } catch {
            // ignore invalid JSON in error response
        }

        throw new ApiError(message, response.status)
    }

    if (response.status === 204) {
        return undefined as T
    }

    return response.json() as Promise<T>
}
