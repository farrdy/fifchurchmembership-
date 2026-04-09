# Church Membership System – AI Agent Instructions

## Project Overview

FIFMI Church Membership Management – Next.js 15 App Router app with MongoDB, JWT auth, and CRUD APIs for members, visitors, newcomers, cell groups, tithes, and SMS announcements.

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS v4
- **Database**: MongoDB + Mongoose
- **Auth**: JWT (jsonwebtoken), bcryptjs
- **Charts**: recharts

## Project Structure

```
src/
├── app/                    # Next.js App Router
│   ├── api/               # API routes (auth, members, visitors, etc.)
│   ├── login/             # Login page (unprotected)
│   ├── members/, visitors/, newcomers/, cellgroup/, tithing/, sms/, users/
│   └── layout.tsx
├── components/            # React components
├── context/               # AuthContext, MembersContext
├── data/                  # Dummy/seed data (members, visitors, etc.)
├── lib/                   # db.ts, jwt.ts, auth.ts, models/
└── types/                 # TypeScript interfaces
```

## Execution Guidelines

### Before Making Changes

1. **Read existing code** – Use the codebase to match current patterns.
2. **Check types** – Use `src/types/` interfaces; keep API payloads aligned.
3. **Auth** – Protected API routes require `Authorization: Bearer <token>`.

### Code Generation Rules

1. **Components**: Functional components, `"use client"` when using hooks/state.
2. **API routes**: Use `connectDB()` from `@/lib/db`, `verifyToken()` from `@/lib/auth` for protected routes.
3. **Forms**: Use the shared `Button` component; modals follow existing modal patterns.
4. **Tables**: Pagination via `Pagination`, search/filter where applicable.
5. **Styling**: Tailwind only; prefer existing color tokens (indigo, purple, teal, emerald).

### Common Tasks

| Task | Approach |
|------|----------|
| New CRUD entity | Add model in `lib/models/`, API in `app/api/<entity>/`, types in `types/` |
| New page | Add `app/<route>/page.tsx`, add nav item in `Sidebar.tsx` |
| New modal | Follow `MemberModal`, `VisitorModal` patterns |
| Auth-protected API | Call `verifyToken(req)` and return 401 if missing |

### Environment Variables

- `MONGODB_URI` – MongoDB connection string (default: `mongodb://localhost:27017/church-membership`)
- `JWT_SECRET` – Secret for JWT signing
- `CLICKATELL_API_KEY` – For SMS (optional)

### Default Login

- **Email**: `admin@church.com`
- **Password**: `admin123`
- Create admin user: `GET /api/auth/seed`
- Seed admin + linked demo data (cell groups, members, tithes, etc.): `GET /api/auth/seed?demo=1` (skips demo if members already exist)

## Do Not

- Use `any` without justification
- Expose secrets or API keys in client code
- Skip error handling in API routes
- Use `img` when `next/image` is appropriate (follow existing patterns)
