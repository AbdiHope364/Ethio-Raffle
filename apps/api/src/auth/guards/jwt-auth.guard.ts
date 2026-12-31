import { Injectable, CanActivate, ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { verifyJwtToken } from '@raffle/auth';
import { prisma } from '@raffle/database';

@Injectable()
export class JwtAuthGuard implements CanActivate {
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const authHeader = request.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new UnauthorizedException('Missing or invalid Authorization header');
    }

    const token = authHeader.split(' ')[1];
    let payload;
    try {
      payload = verifyJwtToken(token);
    } catch {
      throw new UnauthorizedException('Invalid or expired token');
    }

    const user = await prisma.user.findUnique({
      where: { id: payload.sub },
      select: { sessionVersion: true },
    });

    if (!user || (payload.sessionVersion ?? 0) !== user.sessionVersion) {
      throw new UnauthorizedException('Session expired. Please sign in again.');
    }

    request.user = payload;
    return true;
  }
}
