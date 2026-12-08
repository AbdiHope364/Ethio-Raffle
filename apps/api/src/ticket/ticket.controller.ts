import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  UseGuards,
  DefaultValuePipe,
  ParseIntPipe,
} from '@nestjs/common';
import { Permission } from '@ethioluck/types';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RequirePermissions } from '../auth/decorators/permissions.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { TicketService } from './ticket.service';
import { ReserveTicketDto } from './dto/reserve-ticket.dto';
import { ConfirmTicketDto } from './dto/confirm-ticket.dto';

@Controller('tickets')
export class TicketController {
  constructor(private readonly ticketService: TicketService) {}

  @Get('pool/:raffleId')
  async getTicketPool(
    @Param('raffleId') raffleId: string,
    @Query('offset', new DefaultValuePipe(1), ParseIntPipe) offset: number,
    @Query('limit', new DefaultValuePipe(100), ParseIntPipe) limit: number,
  ) {
    const data = await this.ticketService.getTicketPool(raffleId, offset, limit);
    return {
      success: true,
      data,
    };
  }

  @Post('reserve')
  @UseGuards(JwtAuthGuard)
  @RequirePermissions(Permission.PURCHASE_TICKET)
  async reserveTickets(
    @CurrentUser('sub') userId: string,
    @Body() dto: ReserveTicketDto,
  ) {
    const data = await this.ticketService.reserveTickets(userId, dto);
    return {
      success: true,
      message: `${data.count} ticket(s) reserved. Complete payment within 5 minutes.`,
      data,
    };
  }

  @Get('reservation/:reservationId')
  @UseGuards(JwtAuthGuard)
  async getReservationStatus(@Param('reservationId') reservationId: string) {
    const data = await this.ticketService.getReservationStatus(reservationId);
    return {
      success: true,
      data,
    };
  }

  @Post('confirm')
  @UseGuards(JwtAuthGuard)
  @RequirePermissions(Permission.PURCHASE_TICKET)
  async confirmPayment(
    @CurrentUser('sub') userId: string,
    @Body() dto: ConfirmTicketDto,
  ) {
    const data = await this.ticketService.confirmReservationPayment(userId, dto);
    return {
      success: true,
      data,
    };
  }
}
