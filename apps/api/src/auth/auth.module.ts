import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { PrismaClient, prisma } from '@raffle/database';

@Module({
  controllers: [AuthController],
  providers: [AuthService, { provide: PrismaClient, useValue: prisma }],
  exports: [AuthService],
})
export class AuthModule {}
