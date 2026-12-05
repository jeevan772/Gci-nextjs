# Global Computer Institute (GCI) — Next.js Full-Stack + PWA

**Single-project Next.js 14 (App Router) + Prisma + PostgreSQL + PWA** — designed so you can deploy and run it directly from a **mobile phone** (Vercel + Neon PostgreSQL) or a laptop with **1 command**.

## Mobile Phone Se 1-Click Deploy (Bina Laptop)
1. **Free Database (Neon.tech)**: Mobile browser mein `neon.tech` par free PostgreSQL project banayein aur apna `DATABASE_URL` copy karein.
2. **GitHub Upload**: `github.com` par nayi repository banayein aur is ZIP ke saare files upload karein.
3. **Vercel Deploy**: `vercel.com` par GitHub repo import karein → Environment Variables mein `.env.example` wale variables (`DATABASE_URL`, `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `IP_HASH_SALT`, `PAYMENT_GATEWAY_WEBHOOK_SECRET`, `SEED_ADMIN_PASSWORD`) paste karein → **Deploy** dabayein.
4. **Database Tables & Seed**: GitHub Codespaces (ya laptop terminal) mein 1 baar chalayein:
   ```bash
   npx prisma migrate deploy
   npm run prisma:seed
   ```
5. **Android App Icon (PWA)**: Apne Android Chrome mein apna Vercel live link kholein → **3 dots (⋮) → Add to Home screen / Install app** — bilkul native Android app jaisa chalega!

## Laptop / Codespaces Par Local Run (1 Command)
```bash
cp .env.example .env.local
npm install
npx prisma migrate deploy
npm run prisma:seed
npm run dev
```
Open `http://localhost:3000`.
