import {
    BadRequestException,
    ConflictException,
    Injectable,
    UnauthorizedException,
} from '@nestjs/common'
import { randomUUID } from 'node:crypto'

import { mockUsers } from '../common/mock/mock-store'
import type { User, UserPublic } from '../common/types'
import { toPublicUser } from '../common/utils/user.mapper'

@Injectable()
export class AuthService {
    private readonly tokens = new Map<string, string>()

    register(email: string, password: string, name?: string): { token: string; user: UserPublic } {
        const normalizedEmail = email.trim().toLowerCase()

        if (!normalizedEmail || !password) {
            throw new BadRequestException('Email и пароль обязательны')
        }

        if (password.length < 6) {
            throw new BadRequestException('Пароль должен быть не короче 6 символов')
        }

        const exists = mockUsers.some((user) => user.email === normalizedEmail)

        if (exists) {
            throw new ConflictException('Пользователь с таким email уже существует')
        }

        const user: User = {
            id: `user-${randomUUID()}`,
            email: normalizedEmail,
            name: name?.trim() || normalizedEmail.split('@')[0],
            role: 'user',
            password,
        }

        mockUsers.push(user)

        return this.issueToken(user)
    }

    login(email: string, password: string): { token: string; user: UserPublic } {
        const normalizedEmail = email.trim().toLowerCase()
        const user = mockUsers.find(
            (item) => item.email === normalizedEmail && item.password === password,
        )

        if (!user) {
            throw new UnauthorizedException('Неверный email или пароль')
        }

        return this.issueToken(user)
    }

    getUserByToken(token: string): UserPublic | null {
        const userId = this.tokens.get(token)

        if (!userId) {
            return null
        }

        const user = mockUsers.find((item) => item.id === userId)

        return user ? toPublicUser(user) : null
    }

    getProfile(token: string): UserPublic {
        const user = this.getUserByToken(token)

        if (!user) {
            throw new UnauthorizedException('Недействительный токен')
        }

        return user
    }

    private issueToken(user: User): { token: string; user: UserPublic } {
        const token = `mock-token-${user.id}-${randomUUID()}`
        this.tokens.set(token, user.id)

        return {
            token,
            user: toPublicUser(user),
        }
    }
}
