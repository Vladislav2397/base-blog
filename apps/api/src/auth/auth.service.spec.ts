import {
    BadRequestException,
    ConflictException,
    UnauthorizedException,
} from '@nestjs/common'
import { Test, TestingModule } from '@nestjs/testing'
import { getRepositoryToken } from '@nestjs/typeorm'

import { AuthTokenEntity } from '../database/entities/auth-token.entity'
import { UserEntity } from '../database/entities/user.entity'
import * as passwordUtils from '../common/utils/password'
import { AuthService } from './auth.service'

jest.mock('../common/utils/password', () => ({
    hashPassword: jest.fn(),
    verifyPassword: jest.fn(),
}))

const hashPassword = passwordUtils.hashPassword as jest.MockedFunction<
    typeof passwordUtils.hashPassword
>
const verifyPassword = passwordUtils.verifyPassword as jest.MockedFunction<
    typeof passwordUtils.verifyPassword
>

const existingUser: UserEntity = {
    id: 'user-1',
    email: 'user@example.com',
    name: 'Test User',
    role: 'user',
    passwordHash: 'hashed-password',
}

describe('AuthService', () => {
    let service: AuthService
    let usersRepository: {
        findOneBy: jest.Mock
        existsBy: jest.Mock
        save: jest.Mock
    }
    let authTokensRepository: {
        save: jest.Mock
        findOneBy: jest.Mock
    }

    beforeEach(async () => {
        hashPassword.mockResolvedValue('new-hash')
        verifyPassword.mockResolvedValue(true)

        usersRepository = {
            findOneBy: jest.fn(),
            existsBy: jest.fn(),
            save: jest.fn(),
        }

        authTokensRepository = {
            save: jest.fn().mockResolvedValue(undefined),
            findOneBy: jest.fn(),
        }

        const module: TestingModule = await Test.createTestingModule({
            providers: [
                AuthService,
                {
                    provide: getRepositoryToken(UserEntity),
                    useValue: usersRepository,
                },
                {
                    provide: getRepositoryToken(AuthTokenEntity),
                    useValue: authTokensRepository,
                },
            ],
        }).compile()

        service = module.get(AuthService)
    })

    afterEach(() => {
        jest.clearAllMocks()
    })

    describe('login', () => {
        it('returns AuthResponseDto and saves token', async () => {
            usersRepository.findOneBy.mockResolvedValue(existingUser)

            const result = await service.login(
                'user@example.com',
                'password123',
            )

            expect(result.token).toBeDefined()
            expect(result.user.email).toBe('user@example.com')
            expect(result.user.role).toBe('user')
            expect(authTokensRepository.save).toHaveBeenCalledWith(
                expect.objectContaining({ userId: 'user-1' }),
            )
        })

        it('throws UnauthorizedException for invalid password', async () => {
            usersRepository.findOneBy.mockResolvedValue(existingUser)
            verifyPassword.mockResolvedValue(false)

            await expect(
                service.login('user@example.com', 'wrong'),
            ).rejects.toBeInstanceOf(UnauthorizedException)
        })
    })

    describe('register', () => {
        it('creates user with hashed password and role user', async () => {
            usersRepository.existsBy.mockResolvedValue(false)
            usersRepository.save.mockImplementation((user: UserEntity) =>
                Promise.resolve(user),
            )

            const result = await service.register(
                'new@example.com',
                'secret12',
                'New User',
            )

            expect(hashPassword).toHaveBeenCalledWith('secret12')
            expect(usersRepository.save).toHaveBeenCalledWith(
                expect.objectContaining({
                    email: 'new@example.com',
                    role: 'user',
                    passwordHash: 'new-hash',
                }),
            )
            expect(result.user.role).toBe('user')
        })

        it('throws BadRequestException for short password', async () => {
            await expect(
                service.register('a@b.com', '123'),
            ).rejects.toBeInstanceOf(BadRequestException)
        })

        it('throws ConflictException for duplicate email', async () => {
            usersRepository.existsBy.mockResolvedValue(true)

            await expect(
                service.register('user@example.com', 'secret12'),
            ).rejects.toBeInstanceOf(ConflictException)
        })
    })

    describe('getUserByToken', () => {
        it('returns UserDto for valid token', async () => {
            authTokensRepository.findOneBy.mockResolvedValue({
                token: 'valid-token',
                userId: 'user-1',
            })
            usersRepository.findOneBy.mockResolvedValue(existingUser)

            const result = await service.getUserByToken('valid-token')

            expect(result?.email).toBe('user@example.com')
        })

        it('returns null for invalid token', async () => {
            authTokensRepository.findOneBy.mockResolvedValue(null)

            const result = await service.getUserByToken('invalid-token')

            expect(result).toBeNull()
        })
    })
})
