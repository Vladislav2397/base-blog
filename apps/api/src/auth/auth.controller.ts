import {
    Body,
    Controller,
    Get,
    Headers,
    Post,
    UnauthorizedException,
} from '@nestjs/common'

import { AuthService } from './auth.service'
import type { LoginDto } from './dto/login.dto'
import type { RegisterDto } from './dto/register.dto'

@Controller('auth')
export class AuthController {
    constructor(private readonly authService: AuthService) {}

    @Post('register')
    register(@Body() body: RegisterDto) {
        return this.authService.register(body.email, body.password, body.name)
    }

    @Post('login')
    login(@Body() body: LoginDto) {
        return this.authService.login(body.email, body.password)
    }

    @Get('me')
    me(@Headers('authorization') authorization?: string) {
        const token = this.extractToken(authorization)

        return this.authService.getProfile(token)
    }

    private extractToken(authorization?: string): string {
        if (!authorization?.startsWith('Bearer ')) {
            throw new UnauthorizedException('Требуется авторизация')
        }

        return authorization.slice('Bearer '.length).trim()
    }
}
