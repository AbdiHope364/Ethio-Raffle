import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { CustomValidationPipe } from './common/pipes/validation.pipe';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Global Prefix
  app.setGlobalPrefix('api/v1');

  // Input Validation Pipe
  app.useGlobalPipes(new CustomValidationPipe());

  // CORS Security Configuration
  const extraOrigins = (process.env.CORS_ORIGIN || '')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);

  app.enableCors({
    origin: [
      'https://ethioluck.et',
      'https://www.ethioluck.et',
      'https://admin.ethioluck.et',
      'https://ethio-raffle-wf15.vercel.app',
      'https://agent.ethioluck.et',
      'http://localhost:3000',
      'http://localhost:3001',
      'http://localhost:3002',
      ...extraOrigins,
    ],
    credentials: true,
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    allowedHeaders: 'Content-Type,Accept,Authorization,X-Requested-With,X-Signature,verif-hash',
  });

  const port = process.env.PORT || 3005;
  await app.listen(port, '0.0.0.0');
  console.log(`[EthioLuck API Engine] Running securely on http://0.0.0.0:${port}`);
}

bootstrap();
