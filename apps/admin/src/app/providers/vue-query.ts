import type { App } from 'vue'
import { VueQueryPlugin } from '@tanstack/vue-query'

import { createQueryClient } from '@/shared/lib/vue-query'

export function setupVueQuery(app: App) {
    const queryClient = createQueryClient()

    app.use(VueQueryPlugin, { queryClient })

    return queryClient
}
