import { describe, it, expect } from 'vitest'

import { validateRegisterForm } from '../model/validate-register'

describe('validateRegisterForm', () => {
    it('requires valid email and password', () => {
        const errors = validateRegisterForm({
            email: '',
            password: '',
        })

        expect(errors.email).toBeDefined()
        expect(errors.password).toBeDefined()
    })

    it('rejects too short name when provided', () => {
        const errors = validateRegisterForm({
            email: 'user@example.com',
            password: 'secret12',
            name: 'A',
        })

        expect(errors.name).toBeDefined()
        expect(errors.email).toBeUndefined()
    })

    it('passes with valid credentials', () => {
        const errors = validateRegisterForm({
            email: 'user@example.com',
            password: 'secret12',
            name: 'Иван',
        })

        expect(Object.keys(errors)).toHaveLength(0)
    })
})
