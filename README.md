# Lexora Community

> *Sa Vidyā Ya Vimuktaye* — Knowledge that liberates

A premium full-stack community platform for students and young professionals in law, management, and allied domains.

**Tech Stack**: React + Vite + TypeScript + Tailwind CSS + Framer Motion + Supabase

---

## 🚀 Quick Start

### 1. Clone & Install

```bash
git clone <your-repo-url>
cd lexora-community
npm install
```

### 2. Set up Environment Variables

```bash
cp .env.example .env.local
```

Edit `.env.local`:
```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
VITE_APP_URL=http://localhost:5173
```

### 3. Set up Supabase Database

1. Create a new [Supabase project](https://supabase.com)
2. Go to **SQL Editor** and run `supabase/schema.sql`
3. Create these **public** Storage buckets: `avatars`, `magazine-covers`, `magazine-pdfs`
4. Enable Realtime for tables: `announcements`, `notifications`, `activity_logs`

### 4. Run Dev Server

```bash
npm run dev
```

---

## 👥 Role System

| Role | Capabilities |
|---|---|
| **Permanent Owner** | All capabilities. Cannot be removed. Hidden from UI. |
| **Owner** | Manage admins, roles, view logs. Max 4. |
| **Admin** | Manage content. Max 4. |
| **User** | Normal member, edit own profile. |

**Permanent Owner**: `bsmanikanta2004@gmail.com`
**Initial Owner**: `lexora.community@gmail.com`

---

## 🚢 Deployment (Vercel)

1. Push to GitHub
2. Import repo in Vercel
3. Add env vars: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_APP_URL`
4. Deploy — `vercel.json` handles SPA routing

---

*Website designed and implemented by [bsmanikanta2004@gmail.com](mailto:bsmanikanta2004@gmail.com)*
