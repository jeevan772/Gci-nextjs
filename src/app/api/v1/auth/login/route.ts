import { NextRequest } from 'next/server';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma';
import { fail, getClientIp, ok, signAccessToken, signRefreshToken } from '@/lib/auth';
import { isIpBlocked, recordFailedAttempt, recordSuccessfulLogin } from '@/lib/security-shield';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const email = String(body.email || '').trim().toLowerCase();
    const password = String(body.password || '');
    const coarseLocation = typeof body.coarseLocation === 'string' ? body.coarseLocation : undefined;
    const consentGiven = Boolean(body.consentGiven);

    if (!email || !password) return fail('Email and password are required.', 400);

    const ip = getClientIp(req);
    const blockStatus = await isIpBlocked(ip);
    if (blockStatus.blocked) {
      return fail('Access temporarily blocked for 24 hours. Contact Principal to review.', 403);
    }

    const user = await prisma.user.findUnique({
      where: { email },
      include: { studentProfile: { select: { studentCode: true } } },
    });

    if (!user || !user.isActive || !(await bcrypt.compare(password, user.passwordHash))) {
      const res = await recordFailedAttempt({ ip, email, coarseLocation, consentGiven });
      return fail(
        res.blocked
          ? 'Too many failed attempts. Access blocked for 24 hours.'
          : `Invalid credentials (${Math.max(0, 3 - res.attempts)} attempt(s) remaining).`,
        res.blocked ? 403 : 401,
      );
    }

    await recordSuccessfulLogin({ ip, email, coarseLocation, consentGiven }, user.id);
    const accessToken = signAccessToken(user);
    const refreshToken = signRefreshToken(user.id);
    const refreshTokenHash = await bcrypt.hash(refreshToken, 10);
    await prisma.user.update({ where: { id: user.id }, data: { refreshTokenHash } });

    return ok({
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
        studentCode: user.studentProfile?.studentCode ?? null,
      },
    });
  } catch (err: any) {
    return fail(err?.message || 'Login failed', 500);
  }
}
