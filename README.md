# TuitionPro — Tuition Center Management System

Complete management system for Bangladeshi tuition centers.  
Built with **Next.js 15**, **Supabase**, **Tailwind CSS**, and **shadcn/ui**.

---

## 🚀 Quick Start

### 1. Set up Supabase
1. Create a project at [supabase.com](https://supabase.com)
2. Go to **SQL Editor** and run the entire contents of `supabase-schema.sql`
3. Go to **Authentication → Settings** and set your **Site URL** to your domain
4. Add your domain to **Redirect URLs**: `https://your-app.vercel.app/auth/callback`

### 2. Configure environment variables
Copy `.env.local.example` to `.env.local` and fill in:

```env
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5...
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_FREE_PLAN_STUDENT_LIMIT=30
```

### 3. Run locally
```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## 🌐 Deploy to Vercel

1. Push this repo to GitHub
2. Import to [vercel.com](https://vercel.com)
3. Add environment variables in Vercel dashboard:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `NEXT_PUBLIC_SITE_URL` → your Vercel URL e.g. `https://tuitionpro.vercel.app`
   - `NEXT_PUBLIC_FREE_PLAN_STUDENT_LIMIT` → `30`
4. Deploy!

> **Important:** After deploying, update your Supabase redirect URLs to include  
> `https://your-app.vercel.app/auth/callback`

---

## 🐛 Bugs Fixed (from original)

1. **Registration not working** — `emailRedirectTo` was missing from signup, so email confirmation links pointed nowhere. Fixed.
2. **Login showing wrong error** — "Email not confirmed" was masked as "Invalid credentials". Fixed with specific error messages.  
3. **Auth callback route missing** — Email confirmation links had no handler. Added `/auth/callback/route.ts`.
4. **Middleware blocking email confirmation** — The `/auth/callback` route was being redirected away by middleware. Fixed.
5. **`FREE_PLAN_STUDENT_LIMIT` broken on client** — Used `process.env.FREE_PLAN_STUDENT_LIMIT` (server-only) in a client component. Fixed to `NEXT_PUBLIC_FREE_PLAN_STUDENT_LIMIT`.
6. **Google Fonts build-time fetch** — `next/font/google` fails at build time in restricted environments. Switched to HTML `<link>` tag (loads at runtime).
7. **Unescaped quotes in JSX** — Auth layout had raw `"` in JSX strings. Fixed with `&quot;`.
8. **External `<img>` tag** — GitHub avatar URL used raw `<img>` with no fallback. Replaced with an initials avatar fallback.
9. **Unused `useTransition` import** — Students page imported but never used it. Removed.
