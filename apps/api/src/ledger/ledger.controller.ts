import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  UseGuards,
} from '@nestjs/common';
import { UserRole, Permission } from '@ethioluck/types';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { RequirePermissions } from '../auth/decorators/permissions.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { LedgerService } from './ledger.service';
import { DepositWalletDto, TaxConfigDto } from './dto/deposit-wallet.dto';

@Controller('ledger')
export class LedgerController {
  constructor(private readonly ledgerService: LedgerService) {}

  /**
   * Get current user wallet balance & transaction statement
   */
  @Get('wallet/me')
  @UseGuards(JwtAuthGuard)
  async getMyWallet(@CurrentUser('sub') userId: string) {
    const data = await this.ledgerService.getWalletBalance(userId);
    return {
      success: true,
      data,
    };
  }

  /**
   * Deposit funds to current user wallet
   */
  @Post('wallet/deposit')
  @UseGuards(JwtAuthGuard)
  async depositToWallet(
    @CurrentUser('sub') userId: string,
    @Body() dto: DepositWalletDto,
  ) {
    const data = await this.ledgerService.depositToWallet(userId, dto);
    return {
      success: true,
      message: `${dto.amount} ETB deposited to wallet successfully`,
      data,
    };
  }

  /**
   * Financial Admin: Get current Tax & Platform Fee configuration
   */
  @Get('admin/tax-config')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.FINANCE_ADMIN, UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @RequirePermissions(Permission.MANAGE_FINANCE)
  async getTaxConfiguration() {
    const data = await this.ledgerService.getTaxConfiguration();
    return {
      success: true,
      data,
    };
  }

  /**
   * Financial Admin: Update Tax & Platform Fee policy (VAT rate, percentage/fixed fee mode)
   */
  @Post('admin/tax-config')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.FINANCE_ADMIN, UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @RequirePermissions(Permission.MANAGE_FINANCE)
  async updateTaxConfiguration(@Body() dto: TaxConfigDto) {
    const data = await this.ledgerService.updateTaxConfiguration(dto);
    return {
      success: true,
      message: 'Tax and Platform Fee configuration updated successfully',
      data,
    };
  }

  /**
   * Financial Admin: Get VAT Tax Reports for ERCA compliance
   */
  @Get('admin/vat-reports')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.FINANCE_ADMIN, UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @RequirePermissions(Permission.MANAGE_FINANCE)
  async getVatReports() {
    const data = await this.ledgerService.getVatReports();
    return {
      success: true,
      data,
    };
  }

  /**
   * Financial Admin: Run system-wide double-entry financial reconciliation audit
   */
  @Get('admin/reconciliation')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.FINANCE_ADMIN, UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @RequirePermissions(Permission.MANAGE_FINANCE)
  async getReconciliationReport() {
    const data = await this.ledgerService.getReconciliationReport();
    return {
      success: true,
      data,
    };
  }

  /**
   * Financial Admin: Settle raffle seller escrow with configurable tax reserves & platform fees
   */
  @Post('admin/settle-raffle/:raffleId')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.FINANCE_ADMIN, UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @RequirePermissions(Permission.MANAGE_FINANCE)
  async settleRaffleEscrow(@Param('raffleId') raffleId: string) {
    const data = await this.ledgerService.settleRaffleEscrow(raffleId);
    return {
      success: true,
      message: `Escrow settlement executed for raffle '${raffleId}'`,
      data,
    };
  }
}
