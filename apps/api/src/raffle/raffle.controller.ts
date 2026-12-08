import { Controller, Post, Get, Put, Patch, Param, Body, Query, UseGuards } from '@nestjs/common';
import { RaffleService } from './raffle.service';
import { CreateRaffleDto } from './dto/create-raffle.dto';
import { UpdateRaffleDto } from './dto/update-raffle.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { RequirePermissions } from '../auth/decorators/permissions.decorator';
import { UserRole, Permission, RaffleStatus } from '@ethioluck/types';

@Controller('raffles')
export class RaffleController {
  constructor(private readonly raffleService: RaffleService) {}

  // 1. Approved Seller creates raffle
  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.SELLER, UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @RequirePermissions(Permission.CREATE_RAFFLE)
  async createRaffle(
    @CurrentUser('sub') userId: string,
    @Body() dto: CreateRaffleDto
  ) {
    return this.raffleService.createRaffle(userId, dto);
  }

  // 2. Seller edits draft raffle
  @Put(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.SELLER, UserRole.ADMIN, UserRole.SUPER_ADMIN)
  async editRaffle(
    @CurrentUser('sub') userId: string,
    @Param('id') raffleId: string,
    @Body() dto: UpdateRaffleDto
  ) {
    return this.raffleService.editRaffle(userId, raffleId, dto);
  }

  // 3. Seller submits raffle for admin review
  @Post(':id/submit')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.SELLER, UserRole.ADMIN, UserRole.SUPER_ADMIN)
  async submitRaffle(
    @CurrentUser('sub') userId: string,
    @Param('id') raffleId: string
  ) {
    return this.raffleService.submitRaffle(userId, raffleId);
  }

  // 4. Admin approves raffle
  @Post(':id/approve')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.DRAW_ADMIN, UserRole.SUPER_ADMIN)
  @RequirePermissions(Permission.APPROVE_RAFFLE)
  async approveRaffle(
    @CurrentUser('sub') adminUserId: string,
    @Param('id') raffleId: string
  ) {
    return this.raffleService.approveRaffle(adminUserId, raffleId);
  }

  // 5. Publish approved/scheduled raffle to ACTIVE
  @Post(':id/publish')
  @UseGuards(JwtAuthGuard)
  async publishRaffle(
    @CurrentUser('sub') userId: string,
    @Param('id') raffleId: string
  ) {
    return this.raffleService.publishRaffle(userId, raffleId);
  }

  // 6. Pause active raffle
  @Post(':id/pause')
  @UseGuards(JwtAuthGuard)
  async pauseRaffle(
    @CurrentUser('sub') userId: string,
    @Param('id') raffleId: string
  ) {
    return this.raffleService.pauseRaffle(userId, raffleId);
  }

  // 7. Close ticket sales for raffle
  @Post(':id/close')
  @UseGuards(JwtAuthGuard)
  async closeRaffle(
    @CurrentUser('sub') userId: string,
    @Param('id') raffleId: string
  ) {
    return this.raffleService.closeRaffle(userId, raffleId);
  }

  // 8. Public list raffles
  @Get()
  async getRaffles(
    @Query('status') status?: RaffleStatus,
    @Query('category') category?: string
  ) {
    return this.raffleService.getRaffles(status, category);
  }

  // 9. Public get single raffle details
  @Get(':id')
  async getRaffleById(@Param('id') raffleId: string) {
    return this.raffleService.getRaffleById(raffleId);
  }
}
