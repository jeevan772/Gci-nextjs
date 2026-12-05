# Global Computer Institute (GCI) — Enterprise Audit, Security & Deployment Guide

## 1. Architecture Summary
- **Backend (`/backend`)**: NestJS 10 + TypeScript + Prisma ORM + PostgreSQL 16 + Redis 7 (`ioredis`).
  - All **13 versioned (`/api/v1/*`) modules** wired to PostgreSQL via Prisma: `auth`, `users`, `students`, `staff`, `courses`, `admissions`, `attendance`, `fees`, `payments`, `examinations`, `certificates`, `notifications`, `reports`.
  - Global guards bound via `APP_GUARD`: `ThrottlerGuard`, `JwtAuthGuard` (with `@Public()` opt-out), and `RolesGuard` across 6 roles (`SUPER_ADMIN`, `INSTITUTE_ADMIN`, `RECEPTIONIST`, `ACCOUNTANT`, `TEACHER`, `STUDENT`).
  - **SecurityShieldService**: Redis-backed 24-hour IP lockout (`86400s` TTL) after 3 failed login attempts, salted SHA-256 IP hashing (`IP_HASH_SALT`), explicit coarse-location consent tracking, and 30-day log retention (`expiresAt`).
  - **Certificate PDF Security**: `%PDF-` magic-byte verification, 5 MB file limit, UUID storage keys, and strict student ownership verification on download.
- **Frontend (`/frontend`)**: React 18 + Vite + Tailwind CSS + TanStack Query + React Router. Preserves 100% of the approved `#155EEF` / `#111827` / `#F8FAFC` / `#FFFFFF` design system and user workflows, paired with typed API client (`src/api/client.ts`) and hooks (`src/api/hooks.ts`).
- **Android App (`/mobile-android`)**: Expo + React Native + TypeScript + React Navigation + `expo-secure-store` + `expo-location` + `expo-file-system` + `expo-sharing`, with 8 complete screens (`Login`, `StudentDashboard`, `Courses`, `Attendance`, `FeeDetails`, `Certificates`, `Notifications`, `Profile`).

## 2. Required Host / CI Verification Steps Before Production Launch
Because the build sandbox blocks outbound internet (`npm install`), execute the following commands on your staging/CI host to verify compilation, migrations, tests, and load capacity:

```bash
# 1. Start PostgreSQL & Redis (set strong secrets in infra/.env first)
cp backend/.env.example backend/.env
docker compose -f infra/docker-compose.yml up -d postgres redis

# 2. Backend install, Prisma migration, seed, build & Jest suite
cd backend
npm ci
npx prisma migrate deploy
SEED_ADMIN_PASSWORD="ChangeMeStrong!2026" npx ts-node prisma/seed.ts
npm run build
npm test

# 3. Frontend install, typecheck, Vitest & production Vite build
cd ../frontend
npm ci
npm run lint
npm test
npm run build

# 4. Android typecheck & Play Store AAB build
cd ../mobile-android
npm ci
npm run typecheck
npm run build:android:prod

# 5. Load & Concurrency Verification (measure real p95 & error rate before scaling claims)
k6 run -e API_BASE_URL=http://localhost:4000/api/v1 infra/load-tests/k6-smoke-and-load.js
```

## 3. Backup & Disaster Recovery
- **Daily Backup**: `DATABASE_URL=... bash infra/scripts/backup-postgres.sh`
- **Point-in-Time Restore**: `DATABASE_URL=... bash infra/scripts/restore-postgres.sh backups/gci_YYYYMMDD.sql.gz`
