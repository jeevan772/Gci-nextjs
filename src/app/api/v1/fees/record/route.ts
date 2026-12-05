import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { fail, ok, requireAuth } from '@/lib/auth';

export async function POST(req: NextRequest) {
  const { user, error } = requireAuth(req, ['SUPER_ADMIN', 'INSTITUTE_ADMIN', 'ACCOUNTANT']);
  if (error) return error;

  const body = await req.json();
  const { studentId, amountINR, channel, method, referenceNo, idempotencyKey, notes } = body;
  if (!studentId || !amountINR || Number(amountINR) < 1) return fail('Valid studentId and amountINR are required.');

  if (idempotencyKey) {
    const existing = await prisma.feePayment.findUnique({ where: { idempotencyKey } });
    if (existing) return ok({ ...existing, deduplicated: true });
  }

  if (channel === 'ONLINE' && referenceNo) {
    const dup = await prisma.feePayment.findFirst({ where: { channel: 'ONLINE', referenceNo } });
    if (dup) return fail(`Duplicate ONLINE reference: ${referenceNo}`, 409);
  }

  const student = await prisma.student.findUnique({ where: { id: studentId } });
  if (!student) return fail('Student not found', 404);

  const count = await prisma.feePayment.count();
  const receiptNo = `RCP-${new Date().getFullYear()}-${String(count + 101).padStart(4, '0')}`;

  const payment = await prisma.feePayment.create({
    data: {
      studentId,
      amountINR: Number(amountINR),
      receiptNo,
      channel: channel === 'OFFLINE_CASH' ? 'OFFLINE_CASH' : 'ONLINE',
      method: method || (channel === 'OFFLINE_CASH' ? 'Cash Counter' : 'UPI'),
      referenceNo,
      idempotencyKey,
      notes,
      recordedBy: user!.sub,
    },
  });

  await prisma.auditLog.create({
    data: { userId: user!.sub, action: `FEE_SLIP_${payment.channel}`, detail: `${receiptNo} • ₹${payment.amountINR}` },
  });

  return ok(payment, 201);
}
