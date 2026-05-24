import { Column, CreateDateColumn, Entity, PrimaryColumn } from 'typeorm'

@Entity('auth_tokens')
export class AuthTokenEntity {
    @PrimaryColumn()
    token!: string

    @Column()
    userId!: string

    @CreateDateColumn()
    createdAt!: Date
}
