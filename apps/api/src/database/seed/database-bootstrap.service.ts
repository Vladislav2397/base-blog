import { Injectable, Logger, OnModuleInit } from '@nestjs/common'

import { SeedService } from './seed.service'

@Injectable()
export class DatabaseBootstrapService implements OnModuleInit {
    private readonly logger = new Logger(DatabaseBootstrapService.name)

    constructor(private readonly seedService: SeedService) {}

    async onModuleInit(): Promise<void> {
        if (process.env.DB_SKIP_SEED === 'true') {
            return
        }

        const result = await this.seedService.run()

        if (result.seeded) {
            this.logger.log(result.message)
        }
    }
}
