export type UserRoleDto = 'user' | 'admin'

export interface UserDto {
    id: string
    email: string
    name: string
    role: UserRoleDto
}
