-- Complete Enterprise Schema Migration for Global Computer Institute (PostgreSQL 16)
-- Synchronized 1-to-1 with all 17 models in prisma/schema.prisma

CREATE TYPE "Role" AS ENUM ('SUPER_ADMIN', 'INSTITUTE_ADMIN', 'RECEPTIONIST', 'ACCOUNTANT', 'TEACHER', 'STUDENT');
CREATE TYPE "PaymentChannel" AS ENUM ('ONLINE', 'OFFLINE_CASH');
CREATE TYPE "AdmissionStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED');

CREATE TABLE "User" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "email" TEXT NOT NULL UNIQUE,
  "passwordHash" TEXT NOT NULL,
  "fullName" TEXT NOT NULL,
  "role" "Role" NOT NULL DEFAULT 'STUDENT',
  "refreshTokenHash" TEXT,
  "isActive" BOOLEAN NOT NULL DEFAULT true,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE "Course" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "code" TEXT NOT NULL UNIQUE,
  "title" TEXT NOT NULL,
  "category" TEXT NOT NULL,
  "duration" TEXT NOT NULL,
  "feeINR" INTEGER NOT NULL,
  "isActive" BOOLEAN NOT NULL DEFAULT true,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE "Staff" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "staffCode" TEXT NOT NULL UNIQUE,
  "userId" TEXT NOT NULL UNIQUE REFERENCES "User"("id") ON DELETE CASCADE,
  "fullName" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "department" TEXT NOT NULL,
  "phone" TEXT NOT NULL,
  "isActive" BOOLEAN NOT NULL DEFAULT true,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE "Batch" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "name" TEXT NOT NULL,
  "room" TEXT NOT NULL,
  "timing" TEXT NOT NULL,
  "capacity" INTEGER NOT NULL DEFAULT 25,
  "courseId" TEXT NOT NULL REFERENCES "Course"("id") ON DELETE CASCADE,
  "staffId" TEXT REFERENCES "Staff"("id") ON DELETE SET NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX "Batch_courseId_idx" ON "Batch"("courseId");

CREATE TABLE "Student" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "studentCode" TEXT NOT NULL UNIQUE,
  "userId" TEXT NOT NULL UNIQUE REFERENCES "User"("id") ON DELETE CASCADE,
  "fullName" TEXT NOT NULL,
  "phone" TEXT NOT NULL,
  "progressPct" INTEGER NOT NULL DEFAULT 0,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE "Enrollment" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "studentId" TEXT NOT NULL REFERENCES "Student"("id") ON DELETE CASCADE,
  "courseId" TEXT NOT NULL REFERENCES "Course"("id") ON DELETE CASCADE,
  "batchId" TEXT REFERENCES "Batch"("id") ON DELETE SET NULL,
  "progressPct" INTEGER NOT NULL DEFAULT 0,
  "enrolledAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "Enrollment_studentId_courseId_key" UNIQUE ("studentId", "courseId")
);
CREATE INDEX "Enrollment_courseId_idx" ON "Enrollment"("courseId");

CREATE TABLE "Admission" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "studentName" TEXT NOT NULL,
  "phone" TEXT NOT NULL,
  "email" TEXT,
  "courseId" TEXT NOT NULL REFERENCES "Course"("id") ON DELETE RESTRICT,
  "batchName" TEXT NOT NULL,
  "status" "AdmissionStatus" NOT NULL DEFAULT 'PENDING',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX "Admission_status_createdAt_idx" ON "Admission"("status", "createdAt");

CREATE TABLE "Attendance" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "studentId" TEXT NOT NULL REFERENCES "Student"("id") ON DELETE CASCADE,
  "date" TEXT NOT NULL,
  "status" TEXT NOT NULL,
  "markedBy" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "Attendance_studentId_date_key" UNIQUE ("studentId", "date")
);
CREATE INDEX "Attendance_date_idx" ON "Attendance"("date");

CREATE TABLE "FeePayment" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "studentId" TEXT NOT NULL REFERENCES "Student"("id") ON DELETE CASCADE,
  "amountINR" INTEGER NOT NULL,
  "receiptNo" TEXT NOT NULL UNIQUE,
  "channel" "PaymentChannel" NOT NULL DEFAULT 'ONLINE',
  "method" TEXT NOT NULL DEFAULT 'UPI',
  "referenceNo" TEXT,
  "idempotencyKey" TEXT UNIQUE,
  "gatewayOrderId" TEXT,
  "gatewayVerified" BOOLEAN NOT NULL DEFAULT false,
  "installmentNo" INTEGER NOT NULL DEFAULT 1,
  "notes" TEXT,
  "recordedBy" TEXT,
  "paidAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX "FeePayment_studentId_paidAt_idx" ON "FeePayment"("studentId", "paidAt");
CREATE INDEX "FeePayment_channel_idx" ON "FeePayment"("channel");
CREATE INDEX "FeePayment_referenceNo_idx" ON "FeePayment"("referenceNo");

CREATE TABLE "ExamResult" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "studentId" TEXT NOT NULL REFERENCES "Student"("id") ON DELETE CASCADE,
  "examName" TEXT NOT NULL,
  "scorePct" INTEGER NOT NULL,
  "grade" TEXT NOT NULL,
  "examDate" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX "ExamResult_studentId_idx" ON "ExamResult"("studentId");

CREATE TABLE "Certificate" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "certificateNo" TEXT NOT NULL UNIQUE,
  "studentId" TEXT NOT NULL REFERENCES "Student"("id") ON DELETE CASCADE,
  "courseId" TEXT NOT NULL REFERENCES "Course"("id") ON DELETE RESTRICT,
  "grade" TEXT NOT NULL,
  "storageKey" TEXT NOT NULL,
  "originalName" TEXT NOT NULL,
  "mimeType" TEXT NOT NULL DEFAULT 'application/pdf',
  "issuedBy" TEXT NOT NULL,
  "issuedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX "Certificate_studentId_idx" ON "Certificate"("studentId");

CREATE TABLE "StudyMaterial" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "courseId" TEXT NOT NULL REFERENCES "Course"("id") ON DELETE CASCADE,
  "title" TEXT NOT NULL,
  "storageKey" TEXT NOT NULL,
  "sizeBytes" INTEGER NOT NULL,
  "uploadedBy" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX "StudyMaterial_courseId_idx" ON "StudyMaterial"("courseId");

CREATE TABLE "Timetable" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "batchId" TEXT NOT NULL REFERENCES "Batch"("id") ON DELETE CASCADE,
  "dayOfWeek" TEXT NOT NULL,
  "timeSlot" TEXT NOT NULL,
  "subject" TEXT NOT NULL,
  "room" TEXT NOT NULL
);
CREATE INDEX "Timetable_batchId_idx" ON "Timetable"("batchId");

CREATE TABLE "Notification" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "title" TEXT NOT NULL,
  "body" TEXT NOT NULL,
  "tag" TEXT NOT NULL DEFAULT 'Notice',
  "targetRole" "Role",
  "createdBy" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX "Notification_createdAt_idx" ON "Notification"("createdAt");

CREATE TABLE "AuditLog" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "userId" TEXT REFERENCES "User"("id") ON DELETE SET NULL,
  "action" TEXT NOT NULL,
  "detail" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX "AuditLog_createdAt_idx" ON "AuditLog"("createdAt");

CREATE TABLE "SecurityLoginLog" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "userId" TEXT REFERENCES "User"("id") ON DELETE SET NULL,
  "emailAttempted" TEXT NOT NULL,
  "ipHash" TEXT NOT NULL,
  "coarseLocation" TEXT,
  "consentGiven" BOOLEAN NOT NULL DEFAULT false,
  "outcome" TEXT NOT NULL,
  "riskLevel" TEXT NOT NULL DEFAULT 'LOW',
  "expiresAt" TIMESTAMP(3) NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX "SecurityLoginLog_ipHash_createdAt_idx" ON "SecurityLoginLog"("ipHash", "createdAt");
CREATE INDEX "SecurityLoginLog_expiresAt_idx" ON "SecurityLoginLog"("expiresAt");

CREATE TABLE "BlockedIp" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "ipHash" TEXT NOT NULL UNIQUE,
  "maskedIp" TEXT NOT NULL,
  "reason" TEXT NOT NULL,
  "blockedUntil" TIMESTAMP(3) NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX "BlockedIp_blockedUntil_idx" ON "BlockedIp"("blockedUntil");
