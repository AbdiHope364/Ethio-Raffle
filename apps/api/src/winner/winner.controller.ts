import {
  Controller,
  Get,
  Post,
  Body,
  UseGuards,
} from '@nestjs/common';
import { UserRole, Permission } from '@ethioluck/types';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { RequirePermissions } from '../auth/decorators/permissions.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { WinnerService } from './winner.service';
import { ClaimPrizeDto, ReviewClaimDto } from './dto/claim-prize.dto';

@Controller('winner')
export class WinnerController {
  constructor(private readonly winnerService: WinnerService) {}

  /**
   * Winner Dashboard: Get all prizes won by logged-in user
   */
  @Get('my-winnings')
  @UseGuards(JwtAuthGuard)
  async getMyWinnings(@CurrentUser('sub') userId: string) {
    const data = await this.winnerService.getMyWinnings(userId);
    return {
      success: true,
      data,
    };
  }

  /**
   * Buyer / Winner: Initiate prize claim with claimCode
   */
  @Post('claim')
  @UseGuards(JwtAuthGuard)
  @RequirePermissions(Permission.CLAIM_PRIZE)
  async initiatePrizeClaim(
    @CurrentUser('sub') userId: string,
    @Body() dto: ClaimPrizeDto,
  ) {
    const data = await this.winnerService.initiatePrizeClaim(userId, dto);
    return {
      success: true,
      data,
    };
  }

  /**
   * Buyer / Winner: Get current user claim history
   */
  @Get('my-claims')
  @UseGuards(JwtAuthGuard)
  async getMyClaims(@CurrentUser('sub') userId: string) {
    const data = await this.winnerService.getMyClaims(userId);
    return {
      success: true,
      data,
    };
  }

  /**
   * Admin: Get all prize claims for review queue
   */
  @Get('admin/claims')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.FINANCE_ADMIN, UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @RequirePermissions(Permission.PROCESS_PAYOUT)
  async getAdminClaimsQueue() {
    const data = await this.winnerService.getAdminClaimsQueue();
    return {
      success: true,
      data,
    };
  }

  /**
   * Admin: Review and approve/reject prize claim with tax calculation and wallet payout
   */
  @Post('admin/review-claim')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.FINANCE_ADMIN, UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @RequirePermissions(Permission.PROCESS_PAYOUT)
  async adminReviewClaim(
    @CurrentUser('sub') adminUserId: string,
    @Body() dto: ReviewClaimDto,
  ) {
    const data = await this.winnerService.adminReviewClaim(adminUserId, dto);
    return {
      success: true,
      data,
    };
  }
}
