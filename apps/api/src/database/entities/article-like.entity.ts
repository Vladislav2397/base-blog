import { Column, Entity, Index, PrimaryGeneratedColumn } from 'typeorm'

@Entity('article_likes')
@Index(['userId', 'articleId'], { unique: true })
export class ArticleLikeEntity {
    @PrimaryGeneratedColumn('uuid')
    id!: string

    @Column()
    userId!: string

    @Column()
    articleId!: string
}
