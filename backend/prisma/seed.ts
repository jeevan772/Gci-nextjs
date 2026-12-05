import { PrismaClient, Role } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const initialAdminPassword = process.env.SEED_ADMIN_PASSWORD;
  if (!initialAdminPassword || initialAdminPassword.length < 10) {
    throw new Error('Set SEED_ADMIN_PASSWORD (min 10 chars) before running prisma db seed.');
  }

  const hash = await bcrypt.hash(initialAdminPassword, 12);
  await prisma.user.upsert({
    where: { email: 'principal@gci.edu.in' },
    update: {},
    create: {
      email: 'principal@gci.edu.in',
      fullName: 'Principal Rajveer Singh',
      passwordHash: hash,
      role: Role.SUPER_ADMIN,
    },
  });

  const courses = [
    { code: 'AI-2027', title: 'AI + Adobe + Claude AI Power', category: 'AI & Tech', duration: '1 Month', feeINR: 499 },
    { code: 'ADCA-01', title: 'ADCA (1 Year Diploma)', category: 'Diploma', duration: '12 Months', feeINR: 8000 },
    { code: 'DELED-26', title: 'D.El.Ed. (E.T.T.) 2026-28', category: 'Diploma', duration: '2 Years', feeINR: 24000 },
    { code: 'TALLY-GST', title: 'Accounts & Tally / GST', category: 'Accounts', duration: '4 Months', feeINR: 4200 },
    { code: 'DCA-06', title: 'DCA (6 Months)', category: 'Diploma', duration: '6 Months', feeINR: 4800 },
    { code: 'CCA-03', title: 'CCA (Certificate Course)', category: 'Diploma', duration: '3-6 Months', feeINR: 3000 },
    { code: 'TYPING-EP', title: 'Typing (English & Punjabi)', category: 'Accounts', duration: '3 Months', feeINR: 1800 },
    { code: 'WEB-DEV', title: 'Web Development', category: 'Design & Web', duration: '6 Months', feeINR: 6500 },
    { code: 'AI-PY', title: 'AI & Python Basics', category: 'AI & Tech', duration: '4 Months', feeINR: 4500 },
    { code: 'GRAPHIC', title: 'Graphic Design (Photoshop / Canva)', category: 'Design & Web', duration: '3 Months', feeINR: 3800 },
    { code: 'VIDEO', title: 'Video Editing', category: 'Design & Web', duration: '3 Months', feeINR: 4000 },
    { code: 'BASIC', title: 'Computer Basic', category: 'Diploma', duration: '3 Months', feeINR: 2400 },
    { code: 'LANG', title: 'Language (English / Punjabi)', category: 'Accounts', duration: '3 Months', feeINR: 2500 },
    { code: 'HW-SW', title: 'Hardware & Software', category: 'AI & Tech', duration: '4 Months', feeINR: 4500 },
  ];

  for (const c of courses) {
    await prisma.course.upsert({ where: { code: c.code }, update: {}, create: c });
  }
}

main().finally(() => prisma.$disconnect());
