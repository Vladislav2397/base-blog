import { describe, it, expect } from 'vitest'

import { validateLoginForm } from '@/features/auth'

describe('validateLoginForm', () => {
    it('returns errors for empty fields', () => {
        const errors = validateLoginForm({ email: '', password: '' })

        expect(errors.email).toBeDefined()
        expect(errors.password).toBeDefined()
    })

    it('returns error for invalid email', () => {
        const errors = validateLoginForm({
            email: 'invalid',
            password: '123456',
        })

        expect(errors.email).toBeDefined()
        expect(errors.password).toBeUndefined()
    })

    it('returns no errors for valid credentials', () => {
        const errors = validateLoginForm({
            email: 'user@example.com',
            password: '123456',
        })

        expect(Object.keys(errors)).toHaveLength(0)
    })
})
