import { UnauthorizedException } from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import { AuthService } from '../src/modules/auth/auth.service';

describe('AuthService token lifecycle', () => {
  const revoked = new Map<string, string>();
  const mockRedis: any = {
    set: jest.fn(async (k: string, v: string) => { revoked.set(k, v); }),
    get: jest.fn(async (k: string) => revoked.get(k) ?? null),
  };
  const mockShield: any = {
    checkAccessOrThrow: jest.fn(async () => undefined),
    recordFailedAttempt: jest.fn(async () => ({ attempts: 1, blocked: false })),
    recordSuccessfulLogin: jest.fn(async () => undefined),
  };
  const mockJwt: any = {
    signAsync: jest.fn(async (payload: any) => `signed.${payload.sub}.${payload.type || 'access'}`),
    verifyAsync: jest.fn(async () => ({ sub: 'u1', type: 'refresh' })),
  };
  const mockPrisma: any = {
    user: {
      findUnique: jest.fn(),
      update: jest.fn(async () => ({})),
    },
  };

  beforeEach(() => {
    revoked.clear();
    jest.clearAllMocks();
  });

  it('issues access + refresh tokens on valid login with consentGiven', async () => {
    const passwordHash = await bcrypt.hash('StrongPass!2026', 10);
    mockPrisma.user.findUnique.mockResolvedValue({
      id: 'u1',
      email: 'seerat.rai@gci.edu.in',
      fullName: 'Seerat Rai',
      role: 'STUDENT',
      isActive: true,
      passwordHash,
      studentProfile: { studentCode: 'STU001' },
    });

    const svc = new AuthService(mockPrisma, mockJwt, mockRedis, mockShield);
    const res = await svc.login(
      { email: 'seerat.rai@gci.edu.in', password: 'StrongPass!2026', coarseLocation: 'Jalalabad, PB', consentGiven: true },
      '203.0.113.10',
    );
    expect(res.accessToken).toBeDefined();
    expect(res.refreshToken).toBeDefined();
    expect(mockPrisma.user.update).toHaveBeenCalledTimes(1);
  });

  it('revokes refresh hash and access JTI on logout', async () => {
    const svc = new AuthService(mockPrisma, mockJwt, mockRedis, mockShield);
    const res = await svc.logout('u1', 'jti-123');
    expect(res.loggedOut).toBe(true);
    expect(revoked.get('gci:revoked:jti-123')).toBe('1');
  });

  it('rejects refresh when token hash does not match (token reuse protection)', async () => {
    mockPrisma.user.findUnique.mockResolvedValue({
      id: 'u1',
      email: 'seerat.rai@gci.edu.in',
      fullName: 'Seerat Rai',
      role: 'STUDENT',
      isActive: true,
      refreshTokenHash: await bcrypt.hash('other-token', 10),
    });
    const svc = new AuthService(mockPrisma, mockJwt, mockRedis, mockShield);
    await expect(svc.refresh({ refreshToken: 'stolen-old-token' })).rejects.toThrow(UnauthorizedException);
  });
});
