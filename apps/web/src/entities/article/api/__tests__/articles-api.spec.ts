import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import {
    fetchArticle,
    fetchArticles,
    fetchLikedArticles,
    toggleArticleLike,
} from '../articles-api'

const apiFetchMock =
    vi.fn<(path: string, init?: RequestInit) => Promise<unknown>>()

vi.mock('@/shared/api', () => ({
    apiFetch: (path: string, init?: RequestInit) => apiFetchMock(path, init),
    createAuthHeaders: (token: string | null | undefined) =>
        token ? { Authorization: `Bearer ${token}` } : {},
}))

describe('articles-api', () => {
    beforeEach(() => {
        apiFetchMock.mockReset()
    })

    afterEach(() => {
        vi.clearAllMocks()
    })

    it('fetchArticles calls list endpoint with query params', async () => {
        const response = {
            items: [],
            total: 0,
            page: 1,
            limit: 10,
            totalPages: 1,
        }
        apiFetchMock.mockResolvedValue(response)

        const result = await fetchArticles({ page: 1, limit: 10 })

        expect(apiFetchMock).toHaveBeenCalledWith('/articles?page=1&limit=10')
        expect(result).toEqual(response)
    })

    it('fetchArticle calls article detail endpoint', async () => {
        const response = {
            id: '1',
            title: 'Test',
            excerpt: 'Excerpt',
            content: 'Content',
            category: 'News',
            tags: [],
            likesCount: 0,
            publishedAt: '2026-05-24',
        }
        apiFetchMock.mockResolvedValue(response)

        const result = await fetchArticle('1')

        expect(apiFetchMock).toHaveBeenCalledWith('/articles/1')
        expect(result).toEqual(response)
    })

    it('fetchLikedArticles sends Authorization header', async () => {
        apiFetchMock.mockResolvedValue([])

        await fetchLikedArticles('test-token')

        expect(apiFetchMock).toHaveBeenCalledWith('/articles/liked', {
            headers: { Authorization: 'Bearer test-token' },
        })
    })

    it('toggleArticleLike sends POST with Authorization header', async () => {
        const response = {
            id: '1',
            title: 'Test',
            excerpt: 'Excerpt',
            category: 'News',
            tags: [],
            likesCount: 1,
            publishedAt: '2026-05-24',
            likedByMe: true,
        }
        apiFetchMock.mockResolvedValue(response)

        const result = await toggleArticleLike('1', 'test-token')

        expect(apiFetchMock).toHaveBeenCalledWith('/articles/1/like', {
            method: 'POST',
            headers: { Authorization: 'Bearer test-token' },
        })
        expect(result).toEqual(response)
    })

    it('toggleArticleLike can return unlike response', async () => {
        const response = {
            id: '1',
            title: 'Test',
            excerpt: 'Excerpt',
            category: 'News',
            tags: [],
            likesCount: 0,
            publishedAt: '2026-05-24',
            likedByMe: false,
        }
        apiFetchMock.mockResolvedValue(response)

        const result = await toggleArticleLike('1', 'test-token')

        expect(result.likedByMe).toBe(false)
        expect(result.likesCount).toBe(0)
    })
})
