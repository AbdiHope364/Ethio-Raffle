import { createHash, createHmac, randomBytes } from 'node:crypto';
import {
  Injectable,
  BadRequestException,
  UnauthorizedException,
  NotFoundException,
  Inject,
} from '@nestjs/common';
import { createTransport } from 'nodemailer';
import { PrismaClient, prisma } from '@raffle/database';
import { hashPassword, verifyPassword, signJwtToken } from '@raffle/auth';
import {
  UserRole,
  AuthResponse,
  SellerStatus,
  AuditAction,
} from '@raffle/types';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { SellerRegisterDto } from './dto/seller-register.dto';

const RESET_TOKEN_TTL_MS = 15 * 60 * 1000;
const RATE_LIMIT_WINDOW_MS = 60 * 60 * 1000;
const RATE_LIMIT_BUCKET_MS = 60 * 1000;
const GENERIC_RESET_MESSAGE =
  'If an account matches that email, password reset instructions will be sent.';

type ResetAccountType = 'seller' | 'agent';

@Injectable()
export class AuthService {
  constructor(
    @Inject(PrismaClient) private readonly resetDatabase: PrismaClient,
  ) {}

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
    sessionVersion?: number;
  }): AuthResponse {
    const role = this.getAuthRole(user.role);

    const accessToken = signJwtToken({
      sub: user.id,
      phone: user.phone,
      role,
      sessionVersion: user.sessionVersion ?? 0,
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

  async registerAgent(dto: {
    phone: string;
    email: string;
    password: string;
    fullName: string;
    businessName?: string;
    region?: string;
  }) {
    if (!dto || typeof dto !== 'object') {
      throw new BadRequestException('Registration details are required');
    }

    const phone = typeof dto.phone === 'string' ? dto.phone.trim() : '';
    const fullName = typeof dto.fullName === 'string' ? dto.fullName.trim() : '';
    const businessName =
      typeof dto.businessName === 'string' ? dto.businessName.trim() : '';
    const region =
      typeof dto.region === 'string' && dto.region.trim()
        ? dto.region.trim()
        : 'Addis Ababa';
    const email = typeof dto.email === 'string' ? dto.email.trim().toLowerCase() : '';

    if (!phone || !dto.password || !fullName || !email) {
      throw new BadRequestException(
        'Email, phone number, full name, and password are required',
      );
    }

    if (!/^\+?[1-9]\d{7,14}$/.test(phone)) {
      throw new BadRequestException('Enter a valid phone number with country code');
    }

    if (fullName.length < 2 || fullName.length > 120) {
      throw new BadRequestException('Full name must contain 2 to 120 characters');
    }

    if (dto.password.length < 8 || dto.password.length > 128) {
      throw new BadRequestException('Password must contain 8 to 128 characters');
    }

    if (businessName.length > 120 || region.length > 100) {
      throw new BadRequestException('Business name or region is too long');
    }

    if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw new BadRequestException('Enter a valid email address');
    }

    const passwordHash = await hashPassword(dto.password);

    const application = await prisma.$transaction(async (tx) => {
      const existingUser = await tx.user.findUnique({
        where: { phone },
        select: { id: true },
      });

      if (existingUser) {
        throw new BadRequestException(
          'A user with this phone number already exists',
        );
      }

      const existingEmail = await tx.user.findUnique({
        where: { email },
        select: { id: true },
      });

      if (existingEmail) {
        throw new BadRequestException(
          'A user with this email address already exists',
        );
      }

      return tx.user.create({
        data: {
          phone,
          email,
          fullName,
          passwordHash,
          role: UserRole.AGENT,
          status: 'PENDING',
          isVerified: false,
          agentProfile: {
            create: {
              fullName,
              businessName: businessName || null,
              region,
              status: 'PENDING',
              floatBalance: 0,
              creditLimit: 0,
            },
          },
        },
        select: {
          id: true,
          agentProfile: {
            select: {
              id: true,
              status: true,
            },
          },
        },
      });
    });

    return {
      success: true,
      message: 'Agent application submitted. Your account is awaiting approval.',
      applicationId: application.agentProfile?.id,
      status: application.agentProfile?.status,
    };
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


  async registerSeller(dto: SellerRegisterDto) {
    const phone = dto.phone.trim();
    const fullName = dto.fullName.trim();
    const email = dto.email.trim().toLowerCase();
    const businessName = dto.businessName.trim();
    const tinNumber = dto.tinNumber.trim();

    if (!phone || !fullName || !email || !businessName || !tinNumber) {
      throw new BadRequestException('Required seller registration details are missing');
    }

    if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw new BadRequestException('Enter a valid email address');
    }

    const passwordHash = await hashPassword(dto.password);

    const application = await prisma.$transaction(async (tx) => {
      const existingUser = await tx.user.findUnique({
        where: { phone },
        select: { id: true },
      });

      if (existingUser) {
        throw new BadRequestException(
          'A user with this phone number already exists. Please log in instead.',
        );
      }

      const existingEmail = await tx.user.findUnique({
        where: { email },
        select: { id: true },
      });

      if (existingEmail) {
        throw new BadRequestException(
          'A user with this email address already exists. Please log in instead.',
        );
      }

      const existingTin = await tx.seller.findFirst({
        where: { tinNumber },
        select: { id: true },
      });

      if (existingTin) {
        throw new BadRequestException(
          'A business with this TIN number is already registered',
        );
      }

      const user = await tx.user.create({
        data: {
          phone,
          fullName,
          email,
          passwordHash,
          role: UserRole.BUYER,
          isVerified: false,
          kycStatus: 'PENDING',
          sellerProfile: {
            create: {
              businessName,
              prizeCategory: dto.prizeCategory?.trim() || null,
              companyName: dto.companyName.trim(),
              businessAddress: dto.address.trim(),
              city: dto.city.trim(),
              subcity: dto.subcity?.trim() || null,
              contactPerson: fullName,
              phone,
              tinNumber,
              faydaIdNumber: dto.faydaId?.trim() || null,
              licenseRef: dto.registrationNumber?.trim() || null,
              payoutAccount: dto.payoutAccount?.trim() || null,
              region: [dto.city.trim(), dto.subcity?.trim()]
                .filter(Boolean)
                .join(', '),
              status: SellerStatus.PENDING,
            },
          },
        },
        select: {
          id: true,
          sellerProfile: {
            select: {
              id: true,
              status: true,
              businessName: true,
            },
          },
        },
      });

      await tx.auditLog.create({
        data: {
          actorId: user.id,
          actorType: 'SELLER',
          action: AuditAction.KYC_SUBMITTED,
          entityType: 'SELLER',
          entityId: user.sellerProfile!.id,
          afterState: JSON.stringify({
            businessName,
            companyName: dto.companyName.trim(),
            tinNumber,
            registrationNumber: dto.registrationNumber?.trim() || null,
            address: dto.address.trim(),
            city: dto.city.trim(),
            subcity: dto.subcity?.trim() || null,
          }),
        },
      });

      return user;
    });

    return {
      success: true,
      message: 'Seller application submitted. Your account is awaiting approval.',
      applicationId: application.sellerProfile!.id,
      status: application.sellerProfile!.status,
      businessName: application.sellerProfile!.businessName,
    };
  }

  async sellerLogin(dto: LoginDto): Promise<AuthResponse> {
    const phone = dto.phone?.trim();
    const email = dto.email?.trim().toLowerCase();

    if ((!phone && !email) || !dto.password) {
      throw new UnauthorizedException('Invalid phone number or password');
    }

    const user = email
      ? await prisma.user.findUnique({
          where: { email },
          include: { sellerProfile: true },
        })
      : await prisma.user.findUnique({
          where: { phone: phone! },
          include: { sellerProfile: true },
        });

    if (!user || !user.passwordHash) {
      throw new UnauthorizedException('Invalid phone number or password');
    }

    const isValid = await verifyPassword(dto.password, user.passwordHash);

    if (!isValid) {
      throw new UnauthorizedException('Invalid phone number or password');
    }

    if (user.status !== 'ACTIVE') {
      throw new UnauthorizedException('Your account is not active');
    }

    if (!user.sellerProfile) {
      throw new UnauthorizedException('No seller application found for this account');
    }

    if (user.sellerProfile.status !== SellerStatus.APPROVED ||
        user.role !== UserRole.SELLER) {
      throw new UnauthorizedException(
        'Your seller application has not been approved yet',
      );
    }

    return this.createAuthResponse(user);
  }

  async agentLogin(dto: LoginDto): Promise<AuthResponse> {
    const phone = dto.phone?.trim();

    if (!phone || !dto.password) {
      throw new BadRequestException('Phone number and password are required');
    }

    const user = await prisma.user.findUnique({
      where: { phone },
      include: { agentProfile: true },
    });

    if (!user || !user.passwordHash || user.role !== UserRole.AGENT) {
      throw new UnauthorizedException('Invalid agent credentials');
    }

    if (user.status !== 'ACTIVE' || !user.agentProfile ||
        user.agentProfile.status !== 'ACTIVE') {
      throw new UnauthorizedException('Agent account is not active or approved');
    }

    const isValid = await verifyPassword(dto.password, user.passwordHash);

    if (!isValid) {
      throw new UnauthorizedException('Invalid agent credentials');
    }

    return this.createAuthResponse(user);
  }

  async requestPasswordReset(
    accountType: ResetAccountType,
    submittedEmail: string,
  ) {
    const email = submittedEmail.trim().toLowerCase();
    if (
      email.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ) {
      throw new BadRequestException('Enter a valid email address.');
    }

    const now = new Date();
    const withinLimit = await this.consumeRateLimits(
      [{ scope: 'forgot-email', value: email, maximum: 3 }],
      now,
    );

    if (!withinLimit) {
      return { success: true, message: GENERIC_RESET_MESSAGE };
    }

    const user = await this.resetDatabase.user.findUnique({
      where: { email },
      select: {
        id: true,
        sellerProfile: { select: { id: true } },
        agentProfile: { select: { id: true } },
      },
    });

    const hasRequestedAccount =
      accountType === 'seller' ? Boolean(user?.sellerProfile) : Boolean(user?.agentProfile);
    if (!user || !hasRequestedAccount) {
      return { success: true, message: GENERIC_RESET_MESSAGE };
    }

    const token = randomBytes(32).toString('base64url');
    const tokenHash = this.hashResetToken(token);
    const expiresAt = new Date(now.getTime() + RESET_TOKEN_TTL_MS);

    await this.resetDatabase.$transaction(async (tx) => {
      await tx.passwordResetToken.deleteMany({
        where: { expiresAt: { lt: now } },
      });
      await tx.passwordResetToken.updateMany({
        where: { userId: user.id, accountType, usedAt: null },
        data: { usedAt: now },
      });
      await tx.passwordResetToken.create({
        data: {
          tokenHash,
          userId: user.id,
          accountType,
          expiresAt,
        },
      });
    });

    try {
      await this.sendPasswordResetEmail(accountType, email, token);
    } catch (error) {
      try {
        await this.resetDatabase.passwordResetToken.updateMany({
          where: { tokenHash, usedAt: null },
          data: { usedAt: new Date() },
        });
      } catch {
        console.error('Unable to invalidate an undelivered password reset token.');
      }
      if (error instanceof Error) {
        const mailError = error as Error & {
          code?: string;
          responseCode?: number;
          command?: string;
        };

        console.error('Password reset email delivery failed:', {
          name: mailError.name,
          message: mailError.message,
          code: mailError.code,
          responseCode: mailError.responseCode,
          command: mailError.command,
        });
      } else {
        console.error('Password reset email delivery failed: Unknown error');
      }
    }

    return { success: true, message: GENERIC_RESET_MESSAGE };
  }

  async resetPassword(
    accountType: ResetAccountType,
    token: string,
    newPassword: string,
  ) {
    if (
      typeof token !== 'string' ||
      token.length !== 43 ||
      typeof newPassword !== 'string' ||
      newPassword.length < 8 ||
      newPassword.length > 128
    ) {
      throw new BadRequestException('This password reset link is invalid or expired.');
    }

    const now = new Date();
    const tokenHash = this.hashResetToken(token);
    const resetToken = await this.resetDatabase.passwordResetToken.findUnique({
      where: { tokenHash },
      include: {
        user: {
          select: {
            id: true,
            sellerProfile: { select: { id: true } },
            agentProfile: { select: { id: true } },
          },
        },
      },
    });

    const hasRequestedAccount =
      accountType === 'seller'
        ? Boolean(resetToken?.user.sellerProfile)
        : Boolean(resetToken?.user.agentProfile);
    if (
      !resetToken ||
      resetToken.accountType !== accountType ||
      resetToken.usedAt ||
      resetToken.expiresAt <= now ||
      !hasRequestedAccount
    ) {
      throw new BadRequestException('This password reset link is invalid or expired.');
    }

    const passwordHash = await hashPassword(newPassword);
    await this.resetDatabase.$transaction(async (tx) => {
      const consumed = await tx.passwordResetToken.updateMany({
        where: {
          id: resetToken.id,
          accountType,
          usedAt: null,
          expiresAt: { gt: now },
        },
        data: { usedAt: now },
      });

      if (consumed.count !== 1) {
        throw new BadRequestException('This password reset link is invalid or expired.');
      }

      await tx.user.update({
        where: { id: resetToken.user.id },
        data: {
          passwordHash,
          sessionVersion: { increment: 1 },
        },
      });

      await tx.passwordResetToken.updateMany({
        where: {
          userId: resetToken.user.id,
          accountType,
          usedAt: null,
        },
        data: { usedAt: now },
      });
    });

    return { success: true, message: 'Your password has been reset. Please sign in.' };
  }

  private hashResetToken(token: string): string {
    return createHash('sha256').update(token).digest('hex');
  }

  private async consumeRateLimits(
    limits: Array<{ scope: string; value: string; maximum: number }>,
    now: Date,
  ): Promise<boolean> {
    const secret = process.env.JWT_SECRET;
    if (!secret || secret.length < 32) {
      throw new Error('JWT_SECRET must be configured with at least 32 characters');
    }

    const windowStart = new Date(
      Math.floor(now.getTime() / RATE_LIMIT_BUCKET_MS) * RATE_LIMIT_BUCKET_MS,
    );
    const staleBefore = new Date(now.getTime() - RATE_LIMIT_WINDOW_MS);

    return this.resetDatabase.$transaction(async (tx) => {
      await tx.passwordResetRateLimit.deleteMany({
        where: { windowStart: { lt: staleBefore } },
      });

      let allowed = true;
      for (const limit of limits) {
        const key = createHmac('sha256', secret)
          .update(`${limit.scope}:${limit.value}`)
          .digest('hex');
        await tx.passwordResetRateLimit.upsert({
          where: { key_windowStart: { key, windowStart } },
          create: { key, windowStart, count: 1 },
          update: { count: { increment: 1 } },
        });
        const recentRequests = await tx.passwordResetRateLimit.aggregate({
          where: {
            key,
            windowStart: { gte: staleBefore },
          },
          _sum: { count: true },
        });
        if ((recentRequests._sum.count ?? 0) > limit.maximum) allowed = false;
      }

      return allowed;
    });
  }

  private async sendPasswordResetEmail(
    accountType: ResetAccountType,
    email: string,
    token: string,
  ) {
    const gmailUser = process.env.GMAIL_USER?.trim();
    const appPassword = process.env.GMAIL_APP_PASSWORD?.replace(/\s/g, '');
    const appUrl =
      accountType === 'seller'
        ? process.env.SELLER_APP_URL?.trim() || process.env.APP_URL?.trim()
        : process.env.AGENT_APP_URL?.trim();
    const from = process.env.EMAIL_FROM?.trim() || gmailUser;

    if (!gmailUser || !appPassword || !appUrl || !from) {
      throw new Error('Gmail password-reset email configuration is incomplete');
    }

    const baseUrl = new URL(appUrl);
    if (
      baseUrl.username ||
      baseUrl.password ||
      (baseUrl.protocol !== 'https:' &&
        !(process.env.NODE_ENV !== 'production' && baseUrl.protocol === 'http:'))
    ) {
      throw new Error('APP_URL must be a credential-free HTTPS URL');
    }

    const resetUrl = new URL(`/${accountType}/reset-password`, baseUrl);
    resetUrl.hash = new URLSearchParams({ token }).toString();
    const resetLink = resetUrl.toString();
    const safeUrl = resetLink
      .replace(/&/g, '&amp;')
      .replace(/"/g, '&quot;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
    const transporter = createTransport({
      service: 'gmail',
      auth: { user: gmailUser, pass: appPassword },
    });

    await transporter.sendMail({
      from,
      to: email,
      subject: 'Reset your EthioLuck password',
      text: [
        'Hello,',
        '',
        'We received a request to reset the password for your EthioLuck account.',
        `Reset your password within 15 minutes: ${resetLink}`,
        '',
        'If you did not request this change, you can ignore this email.',
        'For your security, do not share this link with anyone.',
        '',
        'EthioLuck Support',
      ].join('\n'),
      html: `<!doctype html>
<html lang="en">
  <body style="margin:0;background:#f8fafc;font-family:Arial,sans-serif;color:#0f172a">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="padding:32px 12px">
      <tr><td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;background:#fff;border:1px solid #e2e8f0;border-radius:16px">
          <tr><td style="padding:32px">
            <div style="font-size:13px;font-weight:700;letter-spacing:2px;color:#059669">ETHIOLUCK</div>
            <h1 style="margin:20px 0 12px;font-size:24px">Reset your password</h1>
            <p style="font-size:15px;line-height:1.6;color:#475569">We received a request to reset the password for your EthioLuck ${accountType} account. Use the button below within 15 minutes.</p>
            <p style="margin:28px 0">
              <a href="${safeUrl}" style="display:inline-block;padding:14px 22px;border-radius:10px;background:#059669;color:#fff;text-decoration:none;font-weight:700">Reset password</a>
            </p>
            <p style="font-size:13px;line-height:1.6;color:#64748b">If the button does not work, copy and paste this link into your browser:<br><a href="${safeUrl}" style="color:#047857;overflow-wrap:anywhere">${safeUrl}</a></p>
            <p style="font-size:13px;line-height:1.6;color:#64748b">If you did not request this change, you can safely ignore this email. Never share this link with anyone.</p>
            <hr style="margin:24px 0;border:0;border-top:1px solid #e2e8f0">
            <p style="margin:0;font-size:12px;color:#94a3b8">EthioLuck Support · Secure access for every draw</p>
          </td></tr>
        </table>
      </td></tr>
    </table>
  </body>
</html>`,
    });
  }

  async getAgentMe(userId: string) {
    const agent = await prisma.agent.findUnique({
      where: { userId },
      include: {
        user: {
          select: {
            id: true,
            phone: true,
            fullName: true,
            role: true,
            isVerified: true,
            status: true,
            createdAt: true,
          },
        },
      },
    });

    if (!agent) {
      throw new NotFoundException('Agent profile not found');
    }

    if (
      agent.user.status !== 'ACTIVE' ||
      agent.user.role !== UserRole.AGENT ||
      agent.status !== 'ACTIVE'
    ) {
      throw new UnauthorizedException('Agent account is not active');
    }

    return {
      id: agent.id,
      userId: agent.userId,
      fullName: agent.fullName,
      businessName: agent.businessName,
      phone: agent.user.phone,
      region: agent.region,
      tier: agent.tier,
      status: agent.status,
      commissionRate: agent.commissionRate,
      dailySalesLimit: agent.dailySalesLimit,
      walletMode: agent.walletMode,
      floatBalance: agent.floatBalance,
      creditLimit: agent.creditLimit,
      isVerified: agent.user.isVerified,
      createdAt: agent.createdAt,
    };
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
