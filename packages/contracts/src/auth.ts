import type { UserDto } from './user'

export interface LoginCredentialsDto {
    email: string
    password: string
}

export interface RegisterCredentialsDto {
    email: string
    password: string
    name?: string
}

export interface AuthResponseDto {
    token: string
    user: UserDto
}
