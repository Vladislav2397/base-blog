import {
    CanActivate,
    ExecutionContext,
    Injectable,
    UnauthorizedException,
} from '@nestjs/common'
import type { Request } from 'express'

import { AuthService } from '../../auth/auth.service'

@Injectable()
export class AuthGuard implements CanActivate {
    constructor(private readonly authService: AuthService) {}

    async canActivate(context: ExecutionContext): Promise<boolean> {
        const request = context.switchToHttp().getRequest<Request>()
        const header = request.headers.authorization

        if (!header?.startsWith('Bearer ')) {
            throw new UnauthorizedException('Требуется авторизация')
        }

        const token = header.slice('Bearer '.length).trim()
        const user = await this.authService.getUserByToken(token)

        if (!user) {
            throw new UnauthorizedException('Недействительный токен')
        }

        request.user = user

        return true
    }
}
