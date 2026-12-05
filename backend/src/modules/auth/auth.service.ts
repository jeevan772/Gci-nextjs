import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { randomUUID } from 'crypto';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '../../prisma/prisma.service';
import { RedisService } from '../../redis/redis.service';
import { SecurityShieldService } from '../../auth/security-shield.service';
import { LoginDto, RefreshTokenDto } from './auth.dto';

const ACCESS_TOKEN_TTL_SECONDS = 15 * 60; // 15 minutes

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
    private readonly redis: RedisService,
    private readonly shield: SecurityShieldService,
  ) {}

  private async issueTokenPair(user: { id: string; email: string; role: string; fullName: string }) {
    const jti = randomUUID();
    const payload = { sub: user.id, email: user.email, role: user.role, fullName: user.fullName, jti };
    const accessToken = await this.jwt.signAsync(payload, {
      secret: process.env.JWT_ACCESS_SECRET,
      expiresIn: '15m',
    });
    const refreshToken = await this.jwt.signAsync(
      { sub: user.id, jti: randomUUID(), type: 'refresh' },
      { secret: process.env.JWT_REFRESH_SECRET, expiresIn: '7d' },
    );
    const refreshTokenHash = await bcrypt.hash(refreshToken, 10);
    await this.prisma.user.update({ where: { id: user.id }, data: { refreshTokenHash } });
    return { accessToken, refreshToken };
  }

  async login(dto: LoginDto, clientIp: string) {
    const ctx = {
      ip: clientIp,
      email: dto.email.trim().toLowerCase(),
      coarseLocation: dto.coarseLocation,
      consentGiven: Boolean(dto.consentGiven),
    };
    await this.shield.checkAccessOrThrow(ctx);

    const user = await this.prisma.user.findUnique({
      where: { email: ctx.email },
      include: { studentProfile: { select: { studentCode: true } } },
    });
    if (!user || !user.isActive || !(await bcrypt.compare(dto.password, user.passwordHash))) {
      const res = await this.shield.recordFailedAttempt(ctx);
      throw new UnauthorizedException(
        res.blocked
          ? 'Too many failed attempts. Access blocked for 24 hours.'
          : `Invalid credentials (${Math.max(0, 3 - res.attempts)} attempt(s) remaining).`,
      );
    }

    await this.shield.recordSuccessfulLogin(ctx, user.id);
    const tokens = await this.issueTokenPair(user);

    return {
      ...tokens,
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
        studentCode: user.studentProfile?.studentCode ?? null,
      },
    };
  }

  async refresh(dto: RefreshTokenDto) {
    let decoded: { sub: string; type?: string };
    try {
      decoded = await this.jwt.verifyAsync(dto.refreshToken, {
        secret: process.env.JWT_REFRESH_SECRET,
      });
    } catch {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }

    if (decoded.type !== 'refresh') {
      throw new UnauthorizedException('Invalid token type');
    }

    const user = await this.prisma.user.findUnique({
      where: { id: decoded.sub },
      include: { studentProfile: { select: { studentCode: true } } },
    });
    if (!user || !user.isActive || !user.refreshTokenHash) {
      throw new UnauthorizedException('Session has been revoked');
    }

    const matches = await bcrypt.compare(dto.refreshToken, user.refreshTokenHash);
    if (!matches) {
      // Possible token reuse attack — revoke active session
      await this.prisma.user.update({ where: { id: user.id }, data: { refreshTokenHash: null } });
      throw new UnauthorizedException('Refresh token reuse detected. Please log in again.');
    }

    const tokens = await this.issueTokenPair(user);
    return {
      ...tokens,
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
        studentCode: user.studentProfile?.studentCode ?? null,
      },
    };
  }

  async logout(userId: string, jti?: string) {
    await this.prisma.user.update({ where: { id: userId }, data: { refreshTokenHash: null } });
    if (jti) {
      await this.redis.set(`gci:revoked:${jti}`, '1', ACCESS_TOKEN_TTL_SECONDS);
    }
    return { loggedOut: true };
  }
}
