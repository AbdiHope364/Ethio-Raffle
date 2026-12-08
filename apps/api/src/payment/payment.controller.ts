import {
  Controller,
  Post,
  Get,
  Body,
  Param,
  Headers,
  UseGuards,
  HttpCode,
  HttpStatus,
  BadRequestException,
} from '@nestjs/common';
import { PaymentProvider, Permission } from '@ethioluck/types';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RequirePermissions } from '../auth/decorators/permissions.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { PaymentService } from './payment.service';
import { InitiatePaymentDto } from './dto/initiate-payment.dto';

@Controller('payments')
export class PaymentController {
  constructor(private readonly paymentService: PaymentService) {}

  @Post('initiate')
  @UseGuards(JwtAuthGuard)
  @RequirePermissions(Permission.PURCHASE_TICKET)
  async initiatePayment(
    @CurrentUser('sub') userId: string,
    @Body() dto: InitiatePaymentDto,
  ) {
    const result = await this.paymentService.initiatePayment(userId, dto);
    return {
      success: true,
      message: 'Payment checkout session initiated successfully',
      data: result,
    };
  }

  @Get(':reference/status')
  @UseGuards(JwtAuthGuard)
  async getPaymentStatus(
    @Param('reference') reference: string,
    @CurrentUser('sub') userId: string,
  ) {
    const data = await this.paymentService.getPaymentStatus(reference, userId);
    return {
      success: true,
      data,
    };
  }

  @Get('my-history')
  @UseGuards(JwtAuthGuard)
  async getUserPayments(@CurrentUser('sub') userId: string) {
    const data = await this.paymentService.getUserPayments(userId);
    return {
      success: true,
      data,
    };
  }

  @Post('webhook/:provider')
  @HttpCode(HttpStatus.OK)
  async handleWebhook(
    @Param('provider') providerStr: string,
    @Headers() headers: Record<string, any>,
    @Body() payload: any,
  ) {
    const providerUpper = providerStr.toUpperCase();
    const validProviders = Object.values(PaymentProvider);

    if (!validProviders.includes(providerUpper as PaymentProvider)) {
      throw new BadRequestException(`Invalid payment provider webhook route '${providerStr}'`);
    }

    const providerEnum = providerUpper as PaymentProvider;
    const result = await this.paymentService.handleWebhook(providerEnum, headers, payload);

    return {
      success: result.processed,
      data: result,
    };
  }
}
