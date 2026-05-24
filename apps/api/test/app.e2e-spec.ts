process.env.DATABASE_PATH = ':memory:'

import { INestApplication } from '@nestjs/common'
import { Test, TestingModule } from '@nestjs/testing'
import type {
    ArticleDto,
    ArticlePreviewDto,
    ArticlesListResponseDto,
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

        it('/api/articles/:id/like (POST) is idempotent', async () => {
            const loginResponse = await request(app.getHttpServer())
                .post('/api/auth/login')
                .send({ email: 'user@example.com', password: 'password123' })
                .expect(201)

            const { token } = getBody<AuthResponseDto>(loginResponse)

            const first = await request(app.getHttpServer())
                .post('/api/articles/3/like')
                .set('Authorization', `Bearer ${token}`)
                .expect(201)

            const second = await request(app.getHttpServer())
                .post('/api/articles/3/like')
                .set('Authorization', `Bearer ${token}`)
                .expect(201)

            expect(getBody<ArticlePreviewDto>(first).likesCount).toBe(1)
            expect(getBody<ArticlePreviewDto>(second).likesCount).toBe(1)
        })
    })
})
