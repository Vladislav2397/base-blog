import { QueryClient, VueQueryPlugin } from '@tanstack/vue-query'

export function createTestQueryClient() {
    return new QueryClient({
        defaultOptions: {
            queries: {
                retry: false,
            },
            mutations: {
                retry: false,
            },
        },
    })
}

export function createTestQueryPlugin() {
    const queryClient = createTestQueryClient()

    return [VueQueryPlugin, { queryClient }] as const
}
