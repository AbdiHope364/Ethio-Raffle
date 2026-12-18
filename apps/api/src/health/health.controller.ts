
import { Controller, Get, Logger } from '@nestjs/common';
import { prisma } from '@raffle/database';

@Controller('health')
export class HealthController {
  private readonly logger = new Logger(HealthController.name);

  @Get()
  async checkHealth() {
    let database = 'connected';

    try {
      await prisma.$queryRaw`SELECT 1`;
    } catch (error) {
      database = 'disconnected';
      this.logger.error(
        'Database health check failed',
        error instanceof Error ? error.stack : String(error),
      );
    }

    return {
      status: database === 'connected' ? 'ok' : 'error',
      service: 'api',
      timestamp: new Date().toISOString(),
      database,
    };
  }
}
