import { NextRequest } from 'next/server';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma';
import { fail, ok, signAccessToken, signRefreshToken, verifyRefreshToken } from '@/lib/auth';

export async function POST(req: NextRequest) {
  try {
    const { refreshToken } = await req.json();
    if (!refreshToken) return fail('refreshToken is required', 400);

    let decoded: { sub: string; type?: string };
    try {
      decoded = verifyRefreshToken(refreshToken);
    } catch {
      return fail('Invalid or expired refresh token', 401);
    }
    if (decoded.type !== 'refresh') return fail('Invalid token type', 401);

    const user = await prisma.user.findUnique({
      where: { id: decoded.sub },
      include: { studentProfile: { select: { studentCode: true } } },
    });
    if (!user || !user.isActive || !user.refreshTokenHash) return fail('Session revoked', 401);

    const matches = await bcrypt.compare(refreshToken, user.refreshTokenHash);
    if (!matches) {
      await prisma.user.update({ where: { id: user.id }, data: { refreshTokenHash: null } });
      return fail('Refresh token reuse detected. Please log in again.', 401);
    }

    const newAccess = signAccessToken(user);
    const newRefresh = signRefreshToken(user.id);
    await prisma.user.update({
      where: { id: user.id },
      data: { refreshTokenHash: await bcrypt.hash(newRefresh, 10) },
    });

    return ok({
      accessToken: newAccess,
      refreshToken: newRefresh,
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
        studentCode: user.studentProfile?.studentCode ?? null,
      },
    });
  } catch {
    return fail('Token refresh failed', 500);
  }
}
