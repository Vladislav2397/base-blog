import { Module } from '@nestjs/common'
import { TypeOrmModule } from '@nestjs/typeorm'

import { ArticlesModule } from '../articles/articles.module'
import { AuthModule } from '../auth/auth.module'
import { AdminGuard } from '../common/guards/admin.guard'
import { UserEntity } from '../database/entities/user.entity'
import { AdminController } from './admin.controller'
import { AdminService } from './admin.service'

@Module({
    imports: [
        TypeOrmModule.forFeature([UserEntity]),
        AuthModule,
        ArticlesModule,
    ],
    controllers: [AdminController],
    providers: [AdminService, AdminGuard],
})
export class AdminModule {}
