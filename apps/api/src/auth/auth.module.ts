import { Module } from '@nestjs/common'
import { TypeOrmModule } from '@nestjs/typeorm'

import { AuthGuard } from '../common/guards/auth.guard'
import { AuthTokenEntity } from '../database/entities/auth-token.entity'
import { UserEntity } from '../database/entities/user.entity'
import { AuthController } from './auth.controller'
import { AuthService } from './auth.service'

@Module({
    imports: [TypeOrmModule.forFeature([UserEntity, AuthTokenEntity])],
    controllers: [AuthController],
    providers: [AuthService, AuthGuard],
    exports: [AuthService, AuthGuard],
})
export class AuthModule {}
