import jwt from 'jsonwebtoken';
import { NextRequest, NextResponse } from 'next/server';
import { randomUUID } from 'crypto';

export type AppRole = 'SUPER_ADMIN' | 'INSTITUTE_ADMIN' | 'RECEPTIONIST' | 'ACCOUNTANT' | 'TEACHER' | 'STUDENT';

export interface AuthPayload {
  sub: string;
  email: string;
  role: AppRole;
  fullName: string;
  jti: string;
}

function getAccessSecret(): string {
  const s = process.env.JWT_ACCESS_SECRET;
  if (!s) throw new Error('JWT_ACCESS_SECRET is not configured');
  return s;
}

function getRefreshSecret(): string {
  const s = process.env.JWT_REFRESH_SECRET;
  if (!s) throw new Error('JWT_REFRESH_SECRET is not configured');
  return s;
}

export function signAccessToken(user: { id: string; email: string; role: string; fullName: string }): string {
  return jwt.sign(
    { sub: user.id, email: user.email, role: user.role, fullName: user.fullName, jti: randomUUID() },
    getAccessSecret(),
    { expiresIn: '15m' },
  );
}

export function signRefreshToken(userId: string): string {
  return jwt.sign({ sub: userId, jti: randomUUID(), type: 'refresh' }, getRefreshSecret(), { expiresIn: '7d' });
}

export function verifyRefreshToken(token: string): { sub: string; type?: string } {
  return jwt.verify(token, getRefreshSecret()) as { sub: string; type?: string };
}

export function getClientIp(req: NextRequest): string {
  const fwd = req.headers.get('x-forwarded-for');
  if (fwd) return fwd.split(',')[0].trim().replace('::ffff:', '');
  return (req.headers.get('x-real-ip') || '127.0.0.1').replace('::ffff:', '');
}

export function requireAuth(req: NextRequest, allowedRoles?: AppRole[]): { user?: AuthPayload; error?: NextResponse } {
  const header = req.headers.get('authorization');
  if (!header || !header.startsWith('Bearer ')) {
    return { error: NextResponse.json({ success: false, message: 'Missing bearer token' }, { status: 401 }) };
  }
  try {
    const payload = jwt.verify(header.slice(7), getAccessSecret()) as AuthPayload;
    if (allowedRoles && !allowedRoles.includes(payload.role)) {
      return { error: NextResponse.json({ success: false, message: 'Insufficient permissions' }, { status: 403 }) };
    }
    return { user: payload };
  } catch {
    return { error: NextResponse.json({ success: false, message: 'Invalid or expired access token' }, { status: 401 }) };
  }
}

export function ok<T>(data: T, status = 200) {
  return NextResponse.json({ success: true, timestamp: new Date().toISOString(), data }, { status });
}

export function fail(message: string, status = 400) {
  return NextResponse.json({ success: false, timestamp: new Date().toISOString(), message }, { status });
}
