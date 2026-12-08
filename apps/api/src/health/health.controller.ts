import { Controller, Get } from '@nestjs/common';
import { dbConnectCheck } from '@ethioluck/database';

@Controller('health')
export class HealthController {
  @Get()
  async checkHealth() {
    const dbStatus = await dbConnectCheck();
    return {
      status: 'ok',
      service: 'api',
      timestamp: new Date().toISOString(),
      database: dbStatus,
    };
  }
}
