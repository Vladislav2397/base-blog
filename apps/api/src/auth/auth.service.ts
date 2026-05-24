import {
    BadRequestException,
    ConflictException,
    Injectable,
    UnauthorizedException,
} from '@nestjs/common'
import { InjectRepository } from '@nestjs/typeorm'
import { randomUUID } from 'node:crypto'
import { Repository } from 'typeorm'

import { AuthTokenEntity } from '../database/entities/auth-token.entity'
import { UserEntity } from '../database/entities/user.entity'
import type { AuthResponseDto, UserDto } from '@base-blog/contracts'
import { hashPassword, verifyPassword } from '../common/utils/password'
import { toPublicUser } from '../common/utils/user.mapper'

@Injectable()
export class AuthService {
    constructor(
        @InjectRepository(UserEntity)
        private readonly usersRepository: Repository<UserEntity>,
        @InjectRepository(AuthTokenEntity)
        private readonly authTokensRepository: Repository<AuthTokenEntity>,
    ) {}

    async register(
        email: string,
        password: string,
        name?: string,
    ): Promise<AuthResponseDto> {
        const normalizedEmail = email.trim().toLowerCase()

        if (!normalizedEmail || !password) {
            throw new BadRequestException('Email и пароль обязательны')
        }

        if (password.length < 6) {
            throw new BadRequestException(
                'Пароль должен быть не короче 6 символов',
            )
        }

        const exists = await this.usersRepository.existsBy({
            email: normalizedEmail,
        })

        if (exists) {
            throw new ConflictException(
                'Пользователь с таким email уже существует',
            )
        }

        const user = await this.usersRepository.save({
            id: `user-${randomUUID()}`,
            email: normalizedEmail,
            name: name?.trim() || normalizedEmail.split('@')[0],
            role: 'user',
            passwordHash: await hashPassword(password),
        })

        return this.issueToken(user)
    }

    async login(email: string, password: string): Promise<AuthResponseDto> {
        const normalizedEmail = email.trim().toLowerCase()
        const user = await this.usersRepository.findOneBy({
            email: normalizedEmail,
        })

        if (!user || !(await verifyPassword(password, user.passwordHash))) {
            throw new UnauthorizedException('Неверный email или пароль')
        }

        return this.issueToken(user)
    }

    async getUserByToken(token: string): Promise<UserDto | null> {
        const authToken = await this.authTokensRepository.findOneBy({ token })

        if (!authToken) {
            return null
        }

        const user = await this.usersRepository.findOneBy({
            id: authToken.userId,
        })

        return user ? toPublicUser(user) : null
    }

    async getProfile(token: string): Promise<UserDto> {
        const user = await this.getUserByToken(token)

        if (!user) {
            throw new UnauthorizedException('Недействительный токен')
        }

        return user
    }

    private async issueToken(user: UserEntity): Promise<AuthResponseDto> {
        const token = `mock-token-${user.id}-${randomUUID()}`

        await this.authTokensRepository.save({
            token,
            userId: user.id,
        })

        return {
            token,
            user: toPublicUser(user),
        }
    }
}
