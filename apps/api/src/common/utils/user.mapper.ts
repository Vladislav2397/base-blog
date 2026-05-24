import type { UserDto } from '@base-blog/contracts'

import type { UserEntity } from '../../database/entities/user.entity'

export function toPublicUser(user: UserEntity): UserDto {
    return {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
    }
}
