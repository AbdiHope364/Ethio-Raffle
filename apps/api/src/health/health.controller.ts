import { Controller, Get } from '@nestjs/common';
import { prisma } from '@raffle/database';

@Controller('health')
export class HealthController {
  @Get()
  async checkHealth() {
    let database = 'connected';

    try {
      await prisma.$queryRaw`SELECT 1`;
    } catch {
      database = 'disconnected';
    }

    return {
      status: database === 'connected' ? 'ok' : 'error',
      service: 'api',
      timestamp: new Date().toISOString(),
      database,
    };
  }
}
