import { Body, Controller, Get, Param, Patch, Query, UseGuards } from '@nestjs/common';
import { UserRole } from '@raffle/types';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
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

  @Get('customers')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.KYC_ADMIN)
  async getCustomers(@Query() query: Record<string, string>) {
    return this.adminService.getCustomers(query);
  }

  @Patch('customers/:id/status')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN)
  async updateCustomerStatus(
    @Param('id') id: string,
    @Body() body: { status: 'ACTIVE' | 'SUSPENDED'; reason?: string },
    @CurrentUser('sub') actorId: string,
  ) {
    return this.adminService.updateCustomerStatus(id, body.status, body.reason, actorId);
  }

  @Get('agents')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.FINANCE_ADMIN)
  async getAgents(@Query() query: Record<string, string>) {
    return this.adminService.getAgents(query);
  }

  @Patch('agents/:id/status')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN)
  async updateAgentStatus(
    @Param('id') id: string,
    @Body() body: { status: 'ACTIVE' | 'SUSPENDED' | 'REVOKED'; reason?: string },
    @CurrentUser('sub') actorId: string,
  ) {
    return this.adminService.updateAgentStatus(id, body.status, body.reason, actorId);
  }

  @Get('team')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN)
  async getTeam(@Query() query: Record<string, string>) {
    return this.adminService.getTeam(query);
  }

  @Patch('team/:id/role')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.SUPER_ADMIN)
  async updateTeamRole(
    @Param('id') id: string,
    @Body() body: { role: string },
    @CurrentUser('sub') actorId: string,
  ) {
    return this.adminService.updateTeamRole(id, body.role, actorId);
  }

  @Get('roles')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN)
  async getRoles() {
    return this.adminService.getRoles();
  }

  @Get('audit-logs')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN)
  async getAuditLogs(@Query() query: Record<string, string>) {
    return this.adminService.getAuditLogs(query);
  }

  @Get('risk-alerts')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN)
  async getRiskAlerts(@Query() query: Record<string, string>) {
    return this.adminService.getRiskAlerts(query);
  }

  @Patch('risk-alerts/:id/resolve')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN)
  async resolveRiskAlert(
    @Param('id') id: string,
    @Body() body: { resolution?: string },
    @CurrentUser('sub') actorId: string,
  ) {
    return this.adminService.resolveRiskAlert(id, body.resolution, actorId);
  }

  @Get('privacy-requests')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN)
  async getPrivacyRequests(@Query() query: Record<string, string>) {
    return this.adminService.getPrivacyRequests(query);
  }

  @Patch('privacy-requests/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN)
  async updatePrivacyRequest(
    @Param('id') id: string,
    @Body() body: { status: 'IN_PROGRESS' | 'COMPLETED' | 'REJECTED'; resolutionNotes?: string },
    @CurrentUser('sub') actorId: string,
  ) {
    return this.adminService.updatePrivacyRequest(
      id,
      body.status,
      body.resolutionNotes,
      actorId,
    );
  }

  @Get('notifications')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.FINANCE_ADMIN, UserRole.KYC_ADMIN, UserRole.DRAW_ADMIN)
  async getNotifications(@Query() query: Record<string, string>) {
    return this.adminService.getNotifications(query);
  }

  @Get('payouts')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.FINANCE_ADMIN)
  async getPayouts(@Query() query: Record<string, string>) {
    return this.adminService.getPayouts(query);
  }

  @Get('agent-wallets')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.FINANCE_ADMIN)
  async getAgentWallets(@Query() query: Record<string, string>) {
    return this.adminService.getAgentWallets(query);
  }
}
