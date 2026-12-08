import { Controller, Post, Get, Body, UseGuards, HttpCode, HttpStatus } from '@nestjs/common';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { RolesGuard } from './guards/roles.guard';
import { CurrentUser } from './decorators/current-user.decorator';
import { Roles } from './decorators/roles.decorator';
import { RequirePermissions } from './decorators/permissions.decorator';
import { JwtPayload, UserRole, Permission } from '@ethioluck/types';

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
