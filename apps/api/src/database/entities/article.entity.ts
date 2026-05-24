import { Column, Entity, PrimaryColumn } from 'typeorm'

@Entity('articles')
export class ArticleEntity {
    @PrimaryColumn()
    id!: string

    @Column()
    title!: string

    @Column()
    excerpt!: string

    @Column({ type: 'text' })
    content!: string

    @Column()
    category!: string

    @Column({ type: 'simple-json' })
    tags!: string[]

    @Column()
    publishedAt!: string
}
