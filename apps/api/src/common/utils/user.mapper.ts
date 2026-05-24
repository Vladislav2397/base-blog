import type { User, UserPublic } from '../types'

export function toPublicUser(user: User): UserPublic {
    return {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
    }
}
