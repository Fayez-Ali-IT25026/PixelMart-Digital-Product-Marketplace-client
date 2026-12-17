# PixelMart - Client (Next.js)

The frontend of **PixelMart**, a digital product marketplace: storefront, authentication
and the buyer/seller/admin dashboards.

The Express + MongoDB API lives in the sibling `api/` project.

## Tech stack

- Next.js (App Router) + React + TypeScript
- Tailwind CSS + shadcn/ui
- Better Auth (email/password and Google) with the MongoDB adapter

## Getting started

```bash
npm install
cp .env.example .env.local   # then fill in the values
npm run dev
```

Open http://localhost:3000.

The API is expected at `http://localhost:8000/api/v1` by default. Override it with
`NEXT_PUBLIC_API_URL`.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Production build |
| `npm run start` | Run the production build |
| `npm run lint` | ESLint |
| `npx tsc --noEmit` | TypeScript check |

## Project structure

```text
src/
├── app/                    # Routes (public store, auth, dashboard, API handlers)
│   ├── (store)/            # Storefront
│   ├── (auth)/             # Sign in / sign up
│   ├── dashboard/          # Buyer, seller and admin dashboards
│   └── api/                # Better Auth, role and upload handlers
├── components/
│   ├── ui/                 # shadcn/ui primitives
│   ├── layout/             # Header, footer, dashboard shell
│   ├── shared/             # Reusable app components
│   └── features/           # Feature-specific components (storefront, auth, seller)
├── hooks/
└── lib/
    ├── api/                # Express API client
    ├── auth/               # Better Auth server/client config, session, roles
    ├── data/               # Static catalog and dashboard data
    ├── db.ts               # MongoDB client
    ├── utils.ts
    └── validation.ts
```

## Environment variables

See `.env.example`. Only variables prefixed with `NEXT_PUBLIC_` are exposed to the
browser - never put database or secret keys in those.
