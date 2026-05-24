process.env.DATABASE_PATH = ':memory:'

import { INestApplication } from '@nestjs/common'
import { Test, TestingModule } from '@nestjs/testing'
import type {
    AdminUsersListResponseDto,
    ArticleDto,
    ArticleLikeResponseDto,
    ArticlePreviewDto,
    ArticlesListResponseDto,
    ArticleTagsListResponseDto,
    AuthResponseDto,
    UserDto,
} from '@base-blog/contracts'
import request from 'supertest'
import { App } from 'supertest/types'

import { AppModule } from './../src/app.module'

function getBody<T>(response: { body: unknown }): T {
    return response.body as T
}

describe('BaseBlog API (e2e)', () => {
    let app: INestApplication<App>

    beforeEach(async () => {
        const moduleFixture: TestingModule = await Test.createTestingModule({
            imports: [AppModule],
        }).compile()

        app = moduleFixture.createNestApplication()
        app.setGlobalPrefix('api')
        await app.init()
    })

    afterEach(async () => {
        await app.close()
    })

    it('/api/health (GET)', () => {
        return request(app.getHttpServer())
            .get('/api/health')
            .expect(200)
            .expect({ status: 'ok' })
    })

    it('/api/articles (GET)', () => {
        return request(app.getHttpServer())
            .get('/api/articles')
            .expect(200)
            .expect(response => {
                const body = getBody<ArticlesListResponseDto>(response)
                expect(body.items).toHaveLength(3)
                expect(body.total).toBe(3)
            })
    })

    it('/api/articles/:id (GET)', () => {
        return request(app.getHttpServer())
            .get('/api/articles/1')
            .expect(200)
            .expect(response => {
                const body = getBody<ArticleDto>(response)
                expect(body.title).toContain('BaseBlog')
                expect(body.content).toBeDefined()
            })
    })

    it('/api/auth/login (POST)', async () => {
        const response = await request(app.getHttpServer())
            .post('/api/auth/login')
            .send({ email: 'user@example.com', password: 'password123' })
            .expect(201)

        const body = getBody<AuthResponseDto>(response)
        expect(body.user.role).toBe('user')
        expect(body.token).toBeDefined()
    })

    it('/api/auth/register (POST)', () => {
        return request(app.getHttpServer())
            .post('/api/auth/register')
            .send({
                email: `new-${Date.now()}@example.com`,
                password: 'secret12',
                name: 'Новый пользователь',
            })
            .expect(201)
            .expect(response => {
                const body = getBody<AuthResponseDto>(response)
                expect(body.user.role).toBe('user')
            })
    })

    it('/api/articles/:id/like (POST) requires auth', async () => {
        const loginResponse = await request(app.getHttpServer())
            .post('/api/auth/login')
            .send({ email: 'user@example.com', password: 'password123' })
            .expect(201)

        const { token } = getBody<AuthResponseDto>(loginResponse)

        return request(app.getHttpServer())
            .post('/api/articles/3/like')
            .set('Authorization', `Bearer ${token}`)
            .expect(201)
            .expect(response => {
                const body = getBody<ArticlePreviewDto>(response)
                expect(body.likesCount).toBe(1)
            })
    })

    it('/api/articles/liked (GET)', async () => {
        const loginResponse = await request(app.getHttpServer())
            .post('/api/auth/login')
            .send({ email: 'user@example.com', password: 'password123' })
            .expect(201)

        const { token } = getBody<AuthResponseDto>(loginResponse)

        return request(app.getHttpServer())
            .get('/api/articles/liked')
            .set('Authorization', `Bearer ${token}`)
            .expect(200)
            .expect(response => {
                const body = getBody<ArticlePreviewDto[]>(response)
                expect(Array.isArray(body)).toBe(true)
                expect(body.length).toBeGreaterThan(0)
            })
    })

    describe('admin', () => {
        async function loginAsAdmin(): Promise<string> {
            const response = await request(app.getHttpServer())
                .post('/api/auth/login')
                .send({ email: 'admin@example.com', password: 'admin12345' })
                .expect(201)

            return getBody<AuthResponseDto>(response).token
        }

        it('/api/admin/tags (GET) returns existing tags', async () => {
            const token = await loginAsAdmin()

            return request(app.getHttpServer())
                .get('/api/admin/tags')
                .set('Authorization', `Bearer ${token}`)
                .expect(200)
                .expect(response => {
                    const body = getBody<ArticleTagsListResponseDto>(response)
                    expect(body.items.length).toBeGreaterThan(0)
                    expect(body.items).toContain('fsd')
                    expect(body.items).toEqual(
                        [...body.items].sort((a, b) =>
                            a.localeCompare(b, 'ru'),
                        ),
                    )
                })
        })

        it('/api/admin/articles (GET) returns all articles for admin', async () => {
            const token = await loginAsAdmin()

            return request(app.getHttpServer())
                .get('/api/admin/articles')
                .set('Authorization', `Bearer ${token}`)
                .expect(200)
                .expect(response => {
                    const body = getBody<ArticlesListResponseDto>(response)
                    expect(body.items.length).toBeGreaterThanOrEqual(3)
                    expect(body.total).toBe(body.items.length)
                })
        })

        it('/api/admin/articles (GET) filters by category, tag and search', async () => {
            const token = await loginAsAdmin()

            const byCategory = await request(app.getHttpServer())
                .get('/api/admin/articles')
                .query({ category: 'Новости' })
                .set('Authorization', `Bearer ${token}`)
                .expect(200)

            const categoryBody = getBody<ArticlesListResponseDto>(byCategory)
            expect(categoryBody.items.length).toBeGreaterThan(0)
            expect(
                categoryBody.items.every(item => item.category === 'Новости'),
            ).toBe(true)

            const byTag = await request(app.getHttpServer())
                .get('/api/admin/articles')
                .query({ tags: 'fsd' })
                .set('Authorization', `Bearer ${token}`)
                .expect(200)

            const tagBody = getBody<ArticlesListResponseDto>(byTag)
            expect(tagBody.items.length).toBeGreaterThan(0)
            expect(
                tagBody.items.every(item => item.tags.includes('fsd')),
            ).toBe(true)

            return request(app.getHttpServer())
                .get('/api/admin/articles')
                .query({ search: '1' })
                .set('Authorization', `Bearer ${token}`)
                .expect(200)
                .expect(response => {
                    const body = getBody<ArticlesListResponseDto>(response)
                    expect(body.items.some(item => item.id === '1')).toBe(true)
                })
        })

        it('/api/admin/categories (GET) returns unique categories', async () => {
            const token = await loginAsAdmin()

            return request(app.getHttpServer())
                .get('/api/admin/categories')
                .set('Authorization', `Bearer ${token}`)
                .expect(200)
                .expect(response => {
                    const body = getBody<{ items: string[] }>(response)
                    expect(body.items.length).toBeGreaterThan(0)
                    expect(new Set(body.items).size).toBe(body.items.length)
                })
        })

        it('/api/admin/articles (POST) creates article', async () => {
            const token = await loginAsAdmin()

            return request(app.getHttpServer())
                .post('/api/admin/articles')
                .set('Authorization', `Bearer ${token}`)
                .send({
                    title: 'Новая статья',
                    excerpt: 'Краткое описание',
                    content: '<p>Текст</p>',
                    category: 'Тест',
                    tags: ['admin'],
                    publishedAt: '2026-05-25',
                })
                .expect(201)
                .expect(response => {
                    const body = getBody<ArticleDto>(response)
                    expect(body.title).toBe('Новая статья')
                    expect(body.id).toBeDefined()
                })
        })

        it('/api/admin/articles/:id (PATCH) updates article', async () => {
            const token = await loginAsAdmin()

            return request(app.getHttpServer())
                .patch('/api/admin/articles/1')
                .set('Authorization', `Bearer ${token}`)
                .send({ title: 'Обновлённый заголовок' })
                .expect(200)
                .expect(response => {
                    const body = getBody<ArticleDto>(response)
                    expect(body.title).toBe('Обновлённый заголовок')
                })
        })

        it('/api/admin/articles/:id (DELETE) removes article', async () => {
            const token = await loginAsAdmin()

            const createResponse = await request(app.getHttpServer())
                .post('/api/admin/articles')
                .set('Authorization', `Bearer ${token}`)
                .send({
                    title: 'На удаление',
                    excerpt: 'Excerpt',
                    content: '<p>x</p>',
                    category: 'Тест',
                    tags: [],
                    publishedAt: '2026-05-25',
                })
                .expect(201)

            const { id } = getBody<ArticleDto>(createResponse)

            await request(app.getHttpServer())
                .delete(`/api/admin/articles/${id}`)
                .set('Authorization', `Bearer ${token}`)
                .expect(204)

            return request(app.getHttpServer())
                .get(`/api/articles/${id}`)
                .expect(404)
        })

        it('/api/admin/users (GET) returns users with liked articles', async () => {
            const token = await loginAsAdmin()

            return request(app.getHttpServer())
                .get('/api/admin/users')
                .set('Authorization', `Bearer ${token}`)
                .expect(200)
                .expect(response => {
                    const body = getBody<AdminUsersListResponseDto>(response)
                    expect(body.total).toBeGreaterThanOrEqual(2)
                    const regularUser = body.items.find(
                        item => item.email === 'user@example.com',
                    )
                    expect(regularUser?.likedArticles.length).toBeGreaterThan(0)
                })
        })

        it('rejects non-admin user', async () => {
            const loginResponse = await request(app.getHttpServer())
                .post('/api/auth/login')
                .send({ email: 'user@example.com', password: 'password123' })
                .expect(201)

            const { token } = getBody<AuthResponseDto>(loginResponse)

            return request(app.getHttpServer())
                .get('/api/admin/articles')
                .set('Authorization', `Bearer ${token}`)
                .expect(403)
        })

        it('requires auth', () => {
            return request(app.getHttpServer())
                .get('/api/admin/articles')
                .expect(401)
        })
    })

    describe('negative scenarios', () => {
        it('/api/auth/login (POST) rejects invalid password', () => {
            return request(app.getHttpServer())
                .post('/api/auth/login')
                .send({ email: 'user@example.com', password: 'wrong-password' })
                .expect(401)
        })

        it('/api/articles/:id/like (POST) requires auth', () => {
            return request(app.getHttpServer())
                .post('/api/articles/1/like')
                .expect(401)
        })

        it('/api/articles/liked (GET) requires auth', () => {
            return request(app.getHttpServer())
                .get('/api/articles/liked')
                .expect(401)
        })

        it('/api/articles/:id (GET) returns 404 for missing article', () => {
            return request(app.getHttpServer())
                .get('/api/articles/missing')
                .expect(404)
        })

        it('/api/auth/register (POST) rejects duplicate email', () => {
            return request(app.getHttpServer())
                .post('/api/auth/register')
                .send({
                    email: 'user@example.com',
                    password: 'secret12',
                    name: 'Duplicate',
                })
                .expect(409)
        })

        it('/api/auth/me (GET) returns profile for valid token', async () => {
            const loginResponse = await request(app.getHttpServer())
                .post('/api/auth/login')
                .send({ email: 'user@example.com', password: 'password123' })
                .expect(201)

            const { token } = getBody<AuthResponseDto>(loginResponse)

            return request(app.getHttpServer())
                .get('/api/auth/me')
                .set('Authorization', `Bearer ${token}`)
                .expect(200)
                .expect(response => {
                    const body = getBody<UserDto>(response)
                    expect(body.email).toBe('user@example.com')
                    expect(body.role).toBe('user')
                })
        })

        it('/api/auth/me (GET) rejects invalid token', () => {
            return request(app.getHttpServer())
                .get('/api/auth/me')
                .set('Authorization', 'Bearer invalid-token')
                .expect(401)
        })

        it('/api/articles/:id/like (POST) toggles like and unlike', async () => {
            const loginResponse = await request(app.getHttpServer())
                .post('/api/auth/login')
                .send({ email: 'user@example.com', password: 'password123' })
                .expect(201)

            const { token } = getBody<AuthResponseDto>(loginResponse)

            const liked = await request(app.getHttpServer())
                .post('/api/articles/3/like')
                .set('Authorization', `Bearer ${token}`)
                .expect(201)

            const likedBody = getBody<ArticleLikeResponseDto>(liked)

            expect(likedBody.likesCount).toBe(1)
            expect(likedBody.likedByMe).toBe(true)

            const unliked = await request(app.getHttpServer())
                .post('/api/articles/3/like')
                .set('Authorization', `Bearer ${token}`)
                .expect(201)

            const unlikedBody = getBody<ArticleLikeResponseDto>(unliked)
            expect(unlikedBody.likesCount).toBe(0)
            expect(unlikedBody.likedByMe).toBe(false)

            return request(app.getHttpServer())
                .get('/api/articles/liked')
                .set('Authorization', `Bearer ${token}`)
                .expect(200)
                .expect(response => {
                    const body = getBody<ArticlePreviewDto[]>(response)
                    expect(body.some(article => article.id === '3')).toBe(false)
                })
        })
    })
})
