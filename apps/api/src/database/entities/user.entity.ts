import { Column, Entity, PrimaryColumn } from 'typeorm'

import type { UserRole } from '../../common/types'

@Entity('users')
export class UserEntity {
    @PrimaryColumn()
    id!: string

    @Column({ unique: true })
    email!: string

    @Column()
    name!: string

    @Column({ type: 'text', default: 'user' })
    role!: UserRole

    @Column()
    passwordHash!: string
}
