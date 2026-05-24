import type { UserPublic } from '../types'
import type { UserEntity } from '../../database/entities/user.entity'

export function toPublicUser(user: UserEntity): UserPublic {
    return {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
    }
}
