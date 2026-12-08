import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { HealthController } from './health/health.controller';
import { AuthModule } from './auth/auth.module';
import { SellerModule } from './seller/seller.module';
import { RaffleModule } from './raffle/raffle.module';
import { TicketModule } from './ticket/ticket.module';
import { PaymentModule } from './payment/payment.module';
import { LedgerModule } from './ledger/ledger.module';
import { DrawModule } from './draw/draw.module';
import { WinnerModule } from './winner/winner.module';
import { AdminModule } from './admin/admin.module';

@Module({
  imports: [
    AuthModule,
    SellerModule,
    RaffleModule,
    TicketModule,
    PaymentModule,
    LedgerModule,
    DrawModule,
    WinnerModule,
    AdminModule,
  ],
  controllers: [AppController, HealthController],
  providers: [AppService],
})
export class AppModule {}
