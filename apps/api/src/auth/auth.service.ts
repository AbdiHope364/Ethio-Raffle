import {
  Injectable,
  BadRequestException,
  UnauthorizedException,
  NotFoundException,
} from '@nestjs/common';
import { prisma } from '@raffle/database';
import { hashPassword, verifyPassword, signJwtToken } from '@raffle/auth';
import { UserRole, AuthResponse } from '@raffle/types';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  private getAuthRole(role: string): UserRole {
    // Map legacy database roles to the authorization system.
    if (role === 'CUSTOMER') return UserRole.BUYER;
    if (role === 'DRAW_OPERATOR') return UserRole.DRAW_ADMIN;

    return role as UserRole;
  }

  private createAuthResponse(user: {
    id: string;
    phone: string;
    fullName: string;
    role: string;
    isVerified: boolean;
  }): AuthResponse {
    const role = this.getAuthRole(user.role);

    const accessToken = signJwtToken({
      sub: user.id,
      phone: user.phone,
      role,
    });

    return {
      accessToken,
      user: {
        id: user.id,
        phone: user.phone,
        name: user.fullName,
        role,
        isVerified: user.isVerified,
      },
    };
  }

  async register(dto: RegisterDto): Promise<AuthResponse> {
    const phone = dto.phone?.trim();
    const fullName = dto.fullName?.trim();

    if (!phone || !dto.password || !fullName) {
      throw new BadRequestException(
        'Phone number, full name, and password are required',
      );
    }

    if (fullName.length < 2) {
      throw new BadRequestException('Full name must contain at least 2 characters');
    }

    if (dto.password.length < 8) {
      throw new BadRequestException('Password must contain at least 8 characters');
    }

    const existingUser = await prisma.user.findUnique({
      where: { phone },
      select: { id: true },
    });

    if (existingUser) {
      throw new BadRequestException(
        'A user with this phone number already exists',
      );
    }

    const passwordHash = await hashPassword(dto.password);

    const user = await prisma.user.create({
      data: {
        phone,
        fullName,
        passwordHash,
        role: UserRole.BUYER,
        isVerified: false,
      },
      select: {
        id: true,
        phone: true,
        fullName: true,
        role: true,
        isVerified: true,
      },
    });

    return this.createAuthResponse(user);
  }

  async login(dto: LoginDto): Promise<AuthResponse> {
    const phone = dto.phone?.trim();

    if (!phone || !dto.password) {
      throw new BadRequestException('Phone number and password are required');
    }

    const user = await prisma.user.findUnique({
      where: { phone },
    });

    if (!user || !user.passwordHash) {
      throw new UnauthorizedException('Invalid phone number or password');
    }

    if (user.status !== 'ACTIVE') {
      throw new UnauthorizedException('This account is not active');
    }

    const isValid = await verifyPassword(dto.password, user.passwordHash);

    if (!isValid) {
      throw new UnauthorizedException('Invalid phone number or password');
    }

    return this.createAuthResponse(user);
  }

  async getMe(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        phone: true,
        fullName: true,
        role: true,
        isVerified: true,
        status: true,
        createdAt: true,
      },
    });

    if (!user) {
      throw new NotFoundException('User profile not found');
    }

    return {
      ...user,
      role: this.getAuthRole(user.role),
    };
  }
}
