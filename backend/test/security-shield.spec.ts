import { ForbiddenException } from '@nestjs/common';
import { SecurityShieldService } from '../src/auth/security-shield.service';

describe('SecurityShieldService', () => {
  const store = new Map<string, string>();
  const mockRedis: any = {
    get: jest.fn(async (k: string) => store.get(k) ?? null),
    set: jest.fn(async (k: string, v: string) => { store.set(k, v); }),
    incrWithTtl: jest.fn(async (k: string) => {
      const next = Number(store.get(k) ?? '0') + 1;
      store.set(k, String(next));
      return next;
    }),
    del: jest.fn(async (k: string) => { store.delete(k); }),
  };
  const mockPrisma: any = {
    blockedIp: {
      upsert: jest.fn(async () => ({})),
      deleteMany: jest.fn(async () => ({})),
    },
    securityLoginLog: {
      create: jest.fn(async () => ({})),
    },
  };

  beforeEach(() => {
    store.clear();
    jest.clearAllMocks();
  });

  it('blocks an IP for 24 hours after 3 failed login attempts', async () => {
    const svc = new SecurityShieldService(mockRedis, mockPrisma);
    const ctx = { ip: '203.0.113.45', email: 'student@gci.edu.in', coarseLocation: 'Jalalabad, PB', consentGiven: true };

    await svc.recordFailedAttempt(ctx);
    await svc.recordFailedAttempt(ctx);
    const third = await svc.recordFailedAttempt(ctx);

    expect(third.blocked).toBe(true);
    expect(mockPrisma.blockedIp.upsert).toHaveBeenCalledTimes(1);
    await expect(svc.checkAccessOrThrow(ctx)).rejects.toThrow(ForbiddenException);
  });

  it('hashes IP addresses deterministically without exposing raw IPs', () => {
    const svc = new SecurityShieldService(mockRedis, mockPrisma);
    const hash1 = svc.hashIp('198.51.100.12');
    const hash2 = svc.hashIp('198.51.100.12');
    expect(hash1).toBe(hash2);
    expect(hash1).not.toContain('198.51.100.12');
  });
});
