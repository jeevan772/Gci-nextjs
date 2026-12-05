import { NextRequest } from 'next/server';
import { randomUUID } from 'crypto';
import * as fs from 'fs';
import * as path from 'path';
import { prisma } from '@/lib/prisma';
import { fail, ok, requireAuth } from '@/lib/auth';

const PDF_MAGIC = Buffer.from('%PDF-');
const MAX_BYTES = 5 * 1024 * 1024;

export async function POST(req: NextRequest) {
  const { user, error } = requireAuth(req, ['SUPER_ADMIN', 'INSTITUTE_ADMIN']);
  if (error) return error;

  const form = await req.formData();
  const file = form.get('file') as File | null;
  const studentId = String(form.get('studentId') || '');
  const courseId = String(form.get('courseId') || '');
  const grade = String(form.get('grade') || 'A');

  if (!file || !studentId || !courseId) return fail('file, studentId, and courseId are required.');
  if (file.type !== 'application/pdf') return fail('Only application/pdf certificates are allowed.');

  const buffer = Buffer.from(await file.arrayBuffer());
  if (buffer.length === 0 || buffer.length > MAX_BYTES) return fail('PDF must be between 1 byte and 5 MB.');
  if (!buffer.subarray(0, 5).equals(PDF_MAGIC)) return fail('Invalid PDF signature (magic bytes check failed).');

  const storageDir = path.resolve(process.env.CERT_STORAGE_DIR || './storage/certificates');
  await fs.promises.mkdir(storageDir, { recursive: true });
  const storageKey = `${randomUUID()}.pdf`;
  await fs.promises.writeFile(path.join(storageDir, storageKey), buffer, { mode: 0o600 });

  const count = await prisma.certificate.count();
  const certificateNo = `GCI-CERT-${new Date().getFullYear()}-${String(count + 1).padStart(4, '0')}`;
  const safeName = path.basename(file.name || `${certificateNo}.pdf`).replace(/[^a-zA-Z0-9._-]/g, '_');

  const cert = await prisma.certificate.create({
    data: { certificateNo, studentId, courseId, grade, storageKey, originalName: safeName, issuedBy: user!.sub },
  });

  return ok(cert, 201);
}
