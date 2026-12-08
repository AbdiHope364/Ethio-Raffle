import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import { UserRole } from '@ethioluck/types';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { AdminService } from './admin.service';

@Controller('admin')
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  /**
   * Executive Dashboard Statistics
   */
  @Get('dashboard-stats')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(
    UserRole.SUPER_ADMIN,
    UserRole.ADMIN,
    UserRole.FINANCE_ADMIN,
    UserRole.KYC_ADMIN,
    UserRole.DRAW_ADMIN,
  )
  async getDashboardStats() {
    const data = await this.adminService.getDashboardStats();
    return {
      success: true,
      data,
    };
  }

  /**
   * System Reports Generator (Sales, Seller, Raffle, Payment, Tax, Platform Revenue, Winner, Draw)
   */
  @Get('reports/:reportType')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(
    UserRole.SUPER_ADMIN,
    UserRole.ADMIN,
    UserRole.FINANCE_ADMIN,
    UserRole.KYC_ADMIN,
    UserRole.DRAW_ADMIN,
  )
  async getReport(@Param('reportType') reportType: string) {
    const data = await this.adminService.getReport(reportType);
    return {
      success: true,
      data,
    };
  }
}
