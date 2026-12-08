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
import { DrawService } from './draw.service';
import { CreateDrawDto } from './dto/create-draw.dto';

@Controller('draws')
export class DrawController {
  constructor(private readonly drawService: DrawService) {}

  /**
   * Admin: Publish secret seed SHA256 commitment BEFORE draw execution
   */
  @Post('commitment')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.DRAW_ADMIN, UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @RequirePermissions(Permission.RUN_DRAW)
  async createDrawCommitment(@Body() dto: CreateDrawDto) {
    const data = await this.drawService.createDrawCommitment(dto);
    return {
      success: true,
      message: 'Draw commitment published successfully. Secret seed hash is locked.',
      data,
    };
  }

  /**
   * Admin: Take ticket Merkle tree snapshot upon sales closure
   */
  @Post(':drawId/snapshot')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.DRAW_ADMIN, UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @RequirePermissions(Permission.RUN_DRAW)
  async takeTicketSnapshot(@Param('drawId') drawId: string) {
    const data = await this.drawService.takeTicketSnapshot(drawId);
    return {
      success: true,
      message: 'Ticket Merkle tree snapshot generated successfully.',
      data,
    };
  }

  /**
   * Admin: Execute provably fair draw, generate winners, create prize claims & settle escrow
   */
  @Post(':drawId/execute')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.DRAW_ADMIN, UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @RequirePermissions(Permission.RUN_DRAW)
  async executeDraw(@Param('drawId') drawId: string) {
    const data = await this.drawService.executeDraw(drawId);
    return {
      success: true,
      message: 'Provably fair draw executed successfully. Winners declared & escrow settled.',
      data,
    };
  }

  /**
   * Public: Cryptographically verify provably fair draw proof
   */
  @Get(':drawId/verify')
  async verifyDraw(@Param('drawId') drawId: string) {
    const data = await this.drawService.verifyDraw(drawId);
    return {
      success: true,
      data,
    };
  }

  /**
   * Public / Authenticated: Get draw details and winners for a raffle
   */
  @Get('raffle/:raffleId')
  async getDrawByRaffle(@Param('raffleId') raffleId: string) {
    const data = await this.drawService.getDrawByRaffle(raffleId);
    return {
      success: true,
      data,
    };
  }
}
