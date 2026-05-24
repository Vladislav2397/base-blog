process.env.DATABASE_PATH = ':memory:'

import { INestApplication } from '@nestjs/common'
import { Test, TestingModule } from '@nestjs/testing'
import request from 'supertest'
import { App } from 'supertest/types'

import { AppModule } from './../src/app.module'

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
                expect(response.body.items).toHaveLength(3)
                expect(response.body.total).toBe(3)
            })
    })

    it('/api/articles/:id (GET)', () => {
        return request(app.getHttpServer())
            .get('/api/articles/1')
            .expect(200)
            .expect(response => {
                expect(response.body.title).toContain('BaseBlog')
                expect(response.body.content).toBeDefined()
            })
    })

    it('/api/auth/login (POST)', async () => {
        const response = await request(app.getHttpServer())
            .post('/api/auth/login')
            .send({ email: 'user@example.com', password: 'password123' })
            .expect(201)

        expect(response.body.user.role).toBe('user')
        expect(response.body.token).toBeDefined()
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
                expect(response.body.user.role).toBe('user')
            })
    })

    it('/api/articles/:id/like (POST) requires auth', async () => {
        const login = await request(app.getHttpServer())
            .post('/api/auth/login')
            .send({ email: 'user@example.com', password: 'password123' })

        return request(app.getHttpServer())
            .post('/api/articles/3/like')
            .set('Authorization', `Bearer ${login.body.token}`)
            .expect(201)
            .expect(response => {
                expect(response.body.likesCount).toBe(1)
            })
    })

    it('/api/articles/liked (GET)', async () => {
        const login = await request(app.getHttpServer())
            .post('/api/auth/login')
            .send({ email: 'user@example.com', password: 'password123' })

        return request(app.getHttpServer())
            .get('/api/articles/liked')
            .set('Authorization', `Bearer ${login.body.token}`)
            .expect(200)
            .expect(response => {
                expect(Array.isArray(response.body)).toBe(true)
                expect(response.body.length).toBeGreaterThan(0)
            })
    })
})
