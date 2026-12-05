import { createHash } from 'crypto';
import { prisma } from './prisma';

const MAX_FAILED_ATTEMPTS = 3;
const BLOCK_MS = 24 * 60 * 60 * 1000; // 24 hours
const LOG_RETENTION_MS = 30 * 24 * 60 * 60 * 1000; // 30 days

export interface SecurityContext {
  ip: string;
  email: string;
  coarseLocation?: string;
  consentGiven?: boolean;
}

export function hashIp(ip: string): string {
  const salt = process.env.IP_HASH_SALT || 'gci-set-ip-hash-salt-in-env';
  return createHash('sha256').update(`${salt}:${ip}`).digest('hex');
}

export function maskIp(ip: string): string {
  const parts = ip.split('.');
  return parts.length === 4 ? `${parts[0]}.${parts[1]}.x.x` : 'masked-ip';
}

export async function isIpBlocked(ip: string): Promise<{ blocked: boolean; reason?: string }> {
  const ipHash = hashIp(ip);
  const record = await prisma.blockedIp.findUnique({ where: { ipHash } });
  if (record && record.blockedUntil > new Date()) {
    return { blocked: true, reason: record.reason };
  }
  return { blocked: false };
}

export async function recordFailedAttempt(ctx: SecurityContext): Promise<{ attempts: number; blocked: boolean }> {
  const ipHash = hashIp(ctx.ip);
  const since = new Date(Date.now() - BLOCK_MS);
  const recentFailures = await prisma.securityLoginLog.count({
    where: { ipHash, outcome: { startsWith: 'FAILED' }, createdAt: { gte: since } },
  });
  const attempts = recentFailures + 1;
  const blocked = attempts >= MAX_FAILED_ATTEMPTS;

  await prisma.securityLoginLog.create({
    data: {
      emailAttempted: ctx.email,
      ipHash,
      coarseLocation: ctx.consentGiven ? (ctx.coarseLocation || 'Not provided') : 'Consent not granted',
      consentGiven: Boolean(ctx.consentGiven),
      outcome: blocked ? 'BLOCKED_24H' : `FAILED_${attempts}`,
      riskLevel: blocked ? 'HIGH' : 'MEDIUM',
      expiresAt: new Date(Date.now() + LOG_RETENTION_MS),
    },
  });

  if (blocked) {
    const blockedUntil = new Date(Date.now() + BLOCK_MS);
    await prisma.blockedIp.upsert({
      where: { ipHash },
      update: { reason: 'Repeated failed login attempts (3/3)', blockedUntil },
      create: { ipHash, maskedIp: maskIp(ctx.ip), reason: 'Repeated failed login attempts (3/3)', blockedUntil },
    });
  }
  return { attempts, blocked };
}

export async function recordSuccessfulLogin(ctx: SecurityContext, userId: string): Promise<void> {
  await prisma.securityLoginLog.create({
    data: {
      userId,
      emailAttempted: ctx.email,
      ipHash: hashIp(ctx.ip),
      coarseLocation: ctx.consentGiven ? (ctx.coarseLocation || 'Not provided') : 'Consent not granted',
      consentGiven: Boolean(ctx.consentGiven),
      outcome: 'VERIFIED_SUCCESS',
      riskLevel: 'LOW',
      expiresAt: new Date(Date.now() + LOG_RETENTION_MS),
    },
  });
}
