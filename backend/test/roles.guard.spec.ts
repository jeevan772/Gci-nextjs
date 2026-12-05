import { Reflector } from '@nestjs/core';
import { RolesGuard } from '../src/common/guards/roles.guard';

describe('RolesGuard', () => {
  const makeContext = (role?: string): any => ({
    getHandler: () => ({}),
    getClass: () => ({}),
    switchToHttp: () => ({
      getRequest: () => ({ user: role ? { sub: 'u1', role } : undefined }),
    }),
  });

  it('allows access when no @Roles metadata is set', () => {
    const reflector = { getAllAndOverride: jest.fn().mockReturnValue(undefined) } as unknown as Reflector;
    const guard = new RolesGuard(reflector);
    expect(guard.canActivate(makeContext('STUDENT'))).toBe(true);
  });

  it('allows SUPER_ADMIN on admin-only routes and blocks STUDENT', () => {
    const reflector = {
      getAllAndOverride: jest.fn().mockReturnValue(['SUPER_ADMIN', 'INSTITUTE_ADMIN']),
    } as unknown as Reflector;
    const guard = new RolesGuard(reflector);
    expect(guard.canActivate(makeContext('SUPER_ADMIN'))).toBe(true);
    expect(() => guard.canActivate(makeContext('STUDENT'))).toThrow();
  });
});
