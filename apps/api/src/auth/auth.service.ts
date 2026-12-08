import { Injectable, BadRequestException, UnauthorizedException, NotFoundException } from '@nestjs/common';
import { prisma } from '@ethioluck/database';
import { hashPassword, verifyPassword, signJwtToken } from '@ethioluck/auth';
import { UserRole, AuthResponse } from '@ethioluck/types';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  async register(dto: RegisterDto): Promise<AuthResponse> {
    if (!dto.phone || !dto.password) {
      throw new BadRequestException('Phone number and password are required');
    }

    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [{ phone: dto.phone }, ...(dto.email ? [{ email: dto.email }] : [])],
      },
    });

    if (existingUser) {
      throw new BadRequestException('A user with this phone number or email already exists');
    }

    const passwordHash = await hashPassword(dto.password);
    const role = dto.role && Object.values(UserRole).includes(dto.role) ? dto.role : UserRole.BUYER;

    const user = await prisma.user.create({
      data: {
        phone: dto.phone,
        email: dto.email,
        name: dto.name,
        passwordHash,
        role: role as any,
        isVerified: false,
        wallet: {
          create: {
            balance: 0.0,
            currency: 'ETB',
          },
        },
      },
    });

    const accessToken = signJwtToken({
      sub: user.id,
      phone: user.phone,
      email: user.email || undefined,
      role: user.role as UserRole,
    });

    return {
      accessToken,
      user: {
        id: user.id,
        phone: user.phone,
        email: user.email || undefined,
        name: user.name || undefined,
        role: user.role as UserRole,
        isVerified: user.isVerified,
      },
    };
  }

  async login(dto: LoginDto): Promise<AuthResponse> {
    if (!dto.phone || !dto.password) {
      throw new BadRequestException('Phone number and password are required');
    }

    const user = await prisma.user.findUnique({
      where: { phone: dto.phone },
    });

    if (!user || !user.passwordHash) {
      throw new UnauthorizedException('Invalid phone number or password');
    }

    const isValid = await verifyPassword(dto.password, user.passwordHash);
    if (!isValid) {
      throw new UnauthorizedException('Invalid phone number or password');
    }

    const accessToken = signJwtToken({
      sub: user.id,
      phone: user.phone,
      email: user.email || undefined,
      role: user.role as UserRole,
    });

    return {
      accessToken,
      user: {
        id: user.id,
        phone: user.phone,
        email: user.email || undefined,
        name: user.name || undefined,
        role: user.role as UserRole,
        isVerified: user.isVerified,
      },
    };
  }

  async getMe(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        phone: true,
        email: true,
        name: true,
        role: true,
        isVerified: true,
        createdAt: true,
      },
    });

    if (!user) {
      throw new NotFoundException('User profile not found');
    }

    return user;
  }
}
