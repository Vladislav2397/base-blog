import { Module } from '@nestjs/common'
import { TypeOrmModule } from '@nestjs/typeorm'

import { buildTypeOrmConfig } from './config/database.config'
import { SeedModule } from './seed/seed.module'

@Module({
    imports: [TypeOrmModule.forRoot(buildTypeOrmConfig()), SeedModule],
    exports: [TypeOrmModule, SeedModule],
})
export class DatabaseModule {}
