# PixelMart - Client (Next.js)

The frontend of **PixelMart**, a multi-vendor digital product marketplace: storefront,
authentication and the buyer/seller/admin dashboards.

The Express + MongoDB API lives in the sibling `api/` project.

## Tech stack

- Next.js 16 (App Router) + React 19 + TypeScript
- Tailwind CSS v4 + shadcn/ui (Base UI primitives)
- Better Auth (email/password + Google) with the MongoDB adapter
- Framer Motion for subtle reveal animations
- Recharts for dashboard charts

## Environment variables

Copy `.env.example` to `.env.local`:

| Variable | Description |
| --- | --- |
| `BETTER_AUTH_SECRET` | Long random secret used by Better Auth |
| `BETTER_AUTH_URL` | Public URL of this app (e.g. `http://localhost:3000`) |
| `DB_URI` | MongoDB connection string (server-only - never exposed to the browser) |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | Google OAuth credentials |
| `IMGBB_API_KEY` | Image host used by `/api/upload` for avatars and product images |
| `NEXT_PUBLIC_API_URL` | Express API base URL (default `http://localhost:8000/api/v1`) |

Only `NEXT_PUBLIC_*` variables reach the browser. Never put database or secret keys there.

## Installation and development

```bash
npm install
cp .env.example .env.local   # then fill in values
npm run dev                 # http://localhost:3000
```

The API must be running (see `../api/README.md`).

## Build and checks

```bash
npm run build      # production build
npm run start      # run the production build
npm run lint       # ESLint
npx tsc --noEmit   # TypeScript check
```

## Project structure

```text
src/
├── app/                 # routes
│   ├── (store)/         # storefront: home, products, categories, about, contact, cart, checkout, payment, legal
│   ├── (auth)/          # sign in / sign up
│   ├── dashboard/       # buyer, seller and admin dashboards
│   └── api/             # Better Auth handler and image upload
├── components/
│   ├── ui/              # shadcn/ui primitives
│   ├── layout/          # header, footer, dashboard shell
│   ├── shared/          # reusable app components
│   └── features/        # feature-specific components (storefront, seller, buyer, admin)
├── hooks/
└── lib/                 # api client, auth, data, utils
```

Authentication is handled by Better Auth in this app; the Express API verifies the JWT it
issues using the JWKS published at `/api/auth/jwks`.
