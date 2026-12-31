import { Controller, Post, Get, Body, UseGuards, HttpCode, HttpStatus, ValidationPipe } from '@nestjs/common';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { AgentRegisterDto } from './dto/agent-register.dto';
import { LoginDto } from './dto/login.dto';
import { SellerRegisterDto } from './dto/seller-register.dto';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { RolesGuard } from './guards/roles.guard';
import { CurrentUser } from './decorators/current-user.decorator';
import { Roles } from './decorators/roles.decorator';
import { RequirePermissions } from './decorators/permissions.decorator';
import { JwtPayload, UserRole, Permission } from '@raffle/types';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  async register(@Body() dto: RegisterDto) {
    return this.authService.register(dto);
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(@Body() dto: LoginDto) {
    return this.authService.login(dto);
  }

  @Post('seller/register')
  async registerSeller(
    @Body(
      new ValidationPipe({
        transform: true,
        whitelist: true,
        forbidNonWhitelisted: true,
        forbidUnknownValues: true,
      }),
    )
    dto: SellerRegisterDto,
  ) {
    return this.authService.registerSeller(dto);
  }

  @Post('agent/register')
  async registerAgent(
    @Body(
      new ValidationPipe({
        transform: true,
        whitelist: true,
        forbidNonWhitelisted: true,
        forbidUnknownValues: true,
      }),
    )
    dto: AgentRegisterDto,
  ) {
    return this.authService.registerAgent(dto);
  }

  @Post('seller/login')
  @HttpCode(HttpStatus.OK)
  async sellerLogin(@Body() dto: LoginDto) {
    return this.authService.sellerLogin(dto);
  }

  @Post('agent/login')
  @HttpCode(HttpStatus.OK)
  async agentLogin(@Body() dto: LoginDto) {
    return this.authService.agentLogin(dto);
  }

  @Post('seller/forgot-password')
  @HttpCode(HttpStatus.OK)
  async requestSellerPasswordReset(
    @Body(new ValidationPipe({ transform: true, whitelist: true, forbidNonWhitelisted: true }))
    dto: ForgotPasswordDto,
  ) {
    return this.authService.requestPasswordReset(
      'seller',
      dto.email,
    );
  }

  @Post('agent/forgot-password')
  @HttpCode(HttpStatus.OK)
  async requestAgentPasswordReset(
    @Body(new ValidationPipe({ transform: true, whitelist: true, forbidNonWhitelisted: true }))
    dto: ForgotPasswordDto,
  ) {
    return this.authService.requestPasswordReset(
      'agent',
      dto.email,
    );
  }

  @Post('seller/reset-password')
  @HttpCode(HttpStatus.OK)
  async resetSellerPassword(
    @Body(new ValidationPipe({ transform: true, whitelist: true, forbidNonWhitelisted: true }))
    dto: ResetPasswordDto,
  ) {
    return this.authService.resetPassword(
      'seller',
      dto.token,
      dto.password,
    );
  }

  @Post('agent/reset-password')
  @HttpCode(HttpStatus.OK)
  async resetAgentPassword(
    @Body(new ValidationPipe({ transform: true, whitelist: true, forbidNonWhitelisted: true }))
    dto: ResetPasswordDto,
  ) {
    return this.authService.resetPassword(
      'agent',
      dto.token,
      dto.password,
    );
  }

  @Get('agent/me')
  @UseGuards(JwtAuthGuard)
  async getAgentMe(@CurrentUser('sub') userId: string) {
    return this.authService.getAgentMe(userId);
  }

  @Post('logout')
  @HttpCode(HttpStatus.OK)
  @UseGuards(JwtAuthGuard)
  async logout() {
    return { success: true, message: 'Logged out successfully' };
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  async getMe(@CurrentUser('sub') userId: string) {
    return this.authService.getMe(userId);
  }

  // Demonstration endpoint to verify Seller permissions vs Admin permissions
  @Get('seller-test')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.SELLER, UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @RequirePermissions(Permission.CREATE_RAFFLE)
  async sellerTestEndpoint(@CurrentUser() user: JwtPayload) {
    return {
      success: true,
      message: 'Seller permission check passed!',
      userRole: user.role,
    };
  }

  // Demonstration endpoint to verify Admin-only approval permissions
  @Get('admin-approval-test')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @RequirePermissions(Permission.APPROVE_RAFFLE)
  async adminApprovalEndpoint(@CurrentUser() user: JwtPayload) {
    return {
      success: true,
      message: 'Admin approval permission check passed!',
      userRole: user.role,
    };
  }
}
