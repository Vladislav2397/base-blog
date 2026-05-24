import { NestFactory } from '@nestjs/core'

import { AppModule } from '../../app.module'
import { SeedService } from './seed.service'

async function bootstrap() {
    process.env.DB_SKIP_SEED = 'true'

    const force = process.argv.includes('--force')
    const app = await NestFactory.createApplicationContext(AppModule, {
        logger: ['error', 'warn', 'log'],
    })

    try {
        const seedService = app.get(SeedService)
        const result = await seedService.run({ force })

        console.log(result.message)
        process.exit(0)
    } finally {
        await app.close()
    }
}

void bootstrap()
