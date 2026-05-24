import type { UserDto } from '@base-blog/contracts'

declare global {
    namespace Express {
        interface Request {
            user?: UserDto
        }
    }
}

export {}
