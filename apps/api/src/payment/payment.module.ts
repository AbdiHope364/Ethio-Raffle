import { Module } from '@nestjs/common';
import { TicketModule } from '../ticket/ticket.module';
import { PaymentController } from './payment.controller';
import { PaymentService } from './payment.service';
import { TelebirrProviderService } from './providers/telebirr.provider';
import { CbeBirrProviderService } from './providers/cbe-birr.provider';
import { ChapaProviderService } from './providers/chapa.provider';
import { BoaProviderService } from './providers/boa.provider';
import { FlutterwaveProviderService } from './providers/flutterwave.provider';
import { MockSandboxProviderService } from './providers/mock-sandbox.provider';

@Module({
  imports: [TicketModule],
  controllers: [PaymentController],
  providers: [
    PaymentService,
    TelebirrProviderService,
    CbeBirrProviderService,
    ChapaProviderService,
    BoaProviderService,
    FlutterwaveProviderService,
    MockSandboxProviderService,
  ],
  exports: [PaymentService],
})
export class PaymentModule {}
