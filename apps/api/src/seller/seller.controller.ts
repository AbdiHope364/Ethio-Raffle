import { Controller, Post, Get, Body, Query, UseGuards } from '@nestjs/common';
import { SellerService } from './seller.service';
import { RegisterSellerDto, UploadDocumentDto } from './dto/register-seller.dto';
import { VerifySellerDto } from './dto/verify-seller.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { RequirePermissions } from '../auth/decorators/permissions.decorator';
import { UserRole, Permission, SellerStatus } from '@ethioluck/types';

@Controller('seller')
export class SellerController {
  constructor(private readonly sellerService: SellerService) {}

  // 1. User registers to become seller
  @Post('register')
  @UseGuards(JwtAuthGuard)
  async registerSeller(
    @CurrentUser('sub') userId: string,
    @Body() dto: RegisterSellerDto
  ) {
    return this.sellerService.registerSeller(userId, dto);
  }

  // 2. Upload document (TIN, Business License, Registration, FAYDA/ID)
  @Post('document')
  @UseGuards(JwtAuthGuard)
  async uploadDocument(
    @CurrentUser('sub') userId: string,
    @Body() dto: UploadDocumentDto
  ) {
    return this.sellerService.uploadDocument(userId, dto);
  }

  // 3. Get my seller profile status
  @Get('profile')
  @UseGuards(JwtAuthGuard)
  async getMyProfile(@CurrentUser('sub') userId: string) {
    return this.sellerService.getMySellerProfile(userId);
  }

  // 4. Admin Interface: List all seller applications
  @Get('admin/applications')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.KYC_ADMIN, UserRole.SUPER_ADMIN)
  @RequirePermissions(Permission.APPROVE_SELLER)
  async getAllApplications(@Query('status') status?: SellerStatus) {
    return this.sellerService.getAllSellerApplications(status);
  }

  // 5. Admin Interface: Approve / Reject / Suspend Seller
  @Post('admin/verify')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.KYC_ADMIN, UserRole.SUPER_ADMIN)
  @RequirePermissions(Permission.APPROVE_SELLER)
  async verifySeller(
    @CurrentUser('sub') adminUserId: string,
    @Body() dto: VerifySellerDto
  ) {
    return this.sellerService.verifySellerApplication(adminUserId, dto);
  }
}
