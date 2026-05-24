import { Column, Entity, PrimaryColumn } from 'typeorm'

import type { UserRoleDto } from '@base-blog/contracts'

@Entity('users')
export class UserEntity {
    @PrimaryColumn()
    id!: string

    @Column({ unique: true })
    email!: string

    @Column()
    name!: string

    @Column({ type: 'text', default: 'user' })
    role!: UserRoleDto

    @Column()
    passwordHash!: string
}
