import { Module } from '@nestjs/common';
import { LedgerModule } from '../ledger/ledger.module';
import { WinnerController } from './winner.controller';
import { WinnerService } from './winner.service';

@Module({
  imports: [LedgerModule],
  controllers: [WinnerController],
  providers: [WinnerService],
  exports: [WinnerService],
})
export class WinnerModule {}
