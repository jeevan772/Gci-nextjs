import { Injectable, ForbiddenException, Logger } from '@nestjs/common';
import { createHash } from 'crypto';
import { RedisService } from '../redis/redis.service';
import { PrismaService } from '../prisma/prisma.service';

export interface LoginSecurityContext {
  ip: string;
  email: string;
  coarseLocation?: string;
  consentGiven?: boolean;
  isVpnOrProxy?: boolean;
}

@Injectable()
export class SecurityShieldService {
  private readonly logger = new Logger(SecurityShieldService.name);
  private readonly MAX_FAILED_ATTEMPTS = 3;
  private readonly BLOCK_TTL_SECONDS = 24 * 60 * 60; // 24 hours
  private readonly LOG_RETENTION_DAYS = 30;

  constructor(
    private readonly redis: RedisService,
    private readonly prisma: PrismaService,
  ) {}

  hashIp(ip: string): string {
    const salt = process.env.IP_HASH_SALT || 'gci-security-salt-set-in-env';
    return createHash('sha256').update(`${salt}:${ip}`).digest('hex');
  }

  maskIp(ip: string): string {
    const parts = ip.split('.');
    return parts.length === 4 ? `${parts[0]}.${parts[1]}.x.x` : 'masked-ip';
  }

  async checkAccessOrThrow(ctx: LoginSecurityContext): Promise<void> {
    const ipHash = this.hashIp(ctx.ip);
    const blocked = await this.redis.get(`gci:block:${ipHash}`);
    if (blocked) {
      throw new ForbiddenException('Access temporarily blocked for 24 hours. Contact Principal to review.');
    }
    if (ctx.isVpnOrProxy) {
      await this.blockIpFor24Hours(ctx.ip, 'Suspicious VPN/Proxy risk signal');
      await this.persistLog(ctx, 'BLOCKED_SUSPICIOUS', 'HIGH');
      throw new ForbiddenException('Suspicious network activity detected. Access blocked for 24 hours.');
    }
  }

  async recordFailedAttempt(ctx: LoginSecurityContext): Promise<{ attempts: number; blocked: boolean }> {
    const ipHash = this.hashIp(ctx.ip);
    const attempts = await this.redis.incrWithTtl(`gci:fail:${ipHash}`, this.BLOCK_TTL_SECONDS);
    const blocked = attempts >= this.MAX_FAILED_ATTEMPTS;

    await this.persistLog(ctx, blocked ? 'BLOCKED_24H' : `FAILED_${attempts}`, blocked ? 'HIGH' : 'MEDIUM');
    if (blocked) {
      await this.blockIpFor24Hours(ctx.ip, 'Repeated failed login attempts (3/3)');
    }
    return { attempts, blocked };
  }

  async recordSuccessfulLogin(ctx: LoginSecurityContext, userId: string): Promise<void> {
    const ipHash = this.hashIp(ctx.ip);
    await this.redis.del(`gci:fail:${ipHash}`);
    await this.persistLog(ctx, 'VERIFIED_SUCCESS', 'LOW', userId);
  }

  async unblockIpByPrincipal(ipHash: string): Promise<void> {
    await this.redis.del(`gci:block:${ipHash}`);
    await this.redis.del(`gci:fail:${ipHash}`);
    await this.prisma.blockedIp.deleteMany({ where: { ipHash } });
    this.logger.log(`Principal unblocked ipHash=${ipHash.slice(0, 12)}...`);
  }

  private async blockIpFor24Hours(ip: string, reason: string): Promise<void> {
    const ipHash = this.hashIp(ip);
    const blockedUntil = new Date(Date.now() + this.BLOCK_TTL_SECONDS * 1000);
    await this.redis.set(`gci:block:${ipHash}`, reason, this.BLOCK_TTL_SECONDS);
    await this.prisma.blockedIp.upsert({
      where: { ipHash },
      update: { reason, blockedUntil },
      create: { ipHash, maskedIp: this.maskIp(ip), reason, blockedUntil },
    });
  }

  private async persistLog(ctx: LoginSecurityContext, outcome: string, riskLevel: string, userId?: string) {
    const expiresAt = new Date(Date.now() + this.LOG_RETENTION_DAYS * 86400 * 1000);
    await this.prisma.securityLoginLog.create({
      data: {
        userId: userId ?? null,
        emailAttempted: ctx.email,
        ipHash: this.hashIp(ctx.ip),
        coarseLocation: ctx.consentGiven ? (ctx.coarseLocation || 'Not provided') : 'Consent not granted',
        consentGiven: Boolean(ctx.consentGiven),
        outcome,
        riskLevel,
        expiresAt,
      },
    });
  }
}
