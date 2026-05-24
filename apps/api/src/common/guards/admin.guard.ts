import {
    CanActivate,
    ExecutionContext,
    ForbiddenException,
    Injectable,
} from '@nestjs/common'
import type { Request } from 'express'

import { AuthGuard } from './auth.guard'

@Injectable()
export class AdminGuard implements CanActivate {
    constructor(private readonly authGuard: AuthGuard) {}

    async canActivate(context: ExecutionContext): Promise<boolean> {
        await this.authGuard.canActivate(context)

        const request = context.switchToHttp().getRequest<Request>()

        if (request.user?.role !== 'admin') {
            throw new ForbiddenException('Доступ только для администратора')
        }

        return true
    }
}
