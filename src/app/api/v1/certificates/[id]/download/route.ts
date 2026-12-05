import { NextRequest, NextResponse } from 'next/server';
import * as fs from 'fs';
import * as path from 'path';
import { prisma } from '@/lib/prisma';
import { fail, requireAuth } from '@/lib/auth';

export async function GET(req: NextRequest, context: { params: { id: string } }) {
  const { user, error } = requireAuth(req, ['SUPER_ADMIN', 'INSTITUTE_ADMIN', 'STUDENT']);
  if (error) return error;

  const cert = await prisma.certificate.findUnique({
    where: { id: context.params.id },
    include: { student: true },
  });
  if (!cert) return fail('Certificate not found', 404);
  if (user!.role === 'STUDENT' && cert.student.userId !== user!.sub) {
    return fail('Students may only download their own certificates.', 403);
  }

  const storageDir = path.resolve(process.env.CERT_STORAGE_DIR || './storage/certificates');
  const fullPath = path.join(storageDir, path.basename(cert.storageKey));
  if (!fs.existsSync(fullPath)) return fail('Certificate file missing from storage', 404);

  const fileBytes = await fs.promises.readFile(fullPath);
  return new NextResponse(fileBytes, {
    status: 200,
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="${cert.originalName}"`,
      'X-Content-Type-Options': 'nosniff',
    },
  });
}
