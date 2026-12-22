# CaterPro — Catering Service Management Platform (Client)

> **Live URL:** [https://caterpro-client-gilt.vercel.app](https://caterpro-client-gilt.vercel.app)  
> **Live API:** [https://caterpro-server-alpha.vercel.app](https://caterpro-server-alpha.vercel.app)

CaterPro is a catering service management platform where customers discover and book catering packages, managers run their packages and events, and admins oversee the whole platform. This repo is the Next.js client; the Express API lives in the companion `caterpro-server` repo.

> **Note on "quotation" wording:** The assignment mentions a quotation, but CaterPro's model is a booking whose total (price per person × guests, computed by the server) is paid online after the event is completed, and a printable receipt is provided.

## Features by Role

### Public / Guest
- Premium editorial home page (hero, featured packages, categories, how-it-works, latest reviews, stats)
- Packages list with search, filter, sort, and pagination
- Package details with gallery and full menu grouped by food category
- About and contact pages
- AI chat widget (Gemini via the server) that recommends real packages
- Custom 404 and unauthorized pages

### Customer
- Register/login with email + password or Google (BetterAuth)
- Profile photo upload (ImgBB, key stays server-side)
- Book a package (future date, minimum guests enforced), my bookings with status timeline, cancel a pending booking, report an issue, wishlist (save packages)
- Pay online via SSLCommerz after the event completes (`Awaiting Payment` → `Pay` → gateway → success/fail pages that only trust server-fetched status)
- Payment history, printable receipt, write a review after completion
- Dashboard overview with charts, notifications bell, profile edit

### Manager (created/authorized by admin only)
- Dashboard overview with revenue/booking charts, business profile
- Package CRUD with menu-item editor, image upload, visibility (published/hidden), featured flag, soft delete
- Booking requests: accept/reject; event progress one step at a time (`preparation` → `in progress` → `completed`); month calendar
- Payments list + details (read-only — a manager can never mark a booking Paid)

### Admin
- Overview with platform stats, charts, and recent activity log
- Managers: list, create/authorize, activate/deactivate
- Customers: search, change role
- Packages: edit, visibility, delete
- Categories CRUD
- Bookings: flag, cancel, resolve reported issues
- Transactions list + refund recording

## Page and Section Guide

| Page / Section | Who Uses It | Why It Exists |
| :--- | :--- | :--- |
| Home — Hero + stats | Visitor | Says what CaterPro is in 5 seconds; the numbers are real API counts, not fake |
| Home — Featured Packages | Visitor | Best packages up front so visitors go straight to booking |
| Home — How It Works | Visitor | Explains booking in 3 steps so nobody is confused |
| Home — Popular Categories | Visitor | Browse by event type (Wedding, Corporate, Birthday…) |
| Home — Why Choose + Testimonials | Visitor | Trust: reasons to use CaterPro + real customer reviews |
| Home — Partner CTA | Catering business | Invites caterers to become managers |
| Packages (`/packages`) | Everyone | All packages with search, category + price filter, sort, pagination |
| Package details (`/packages/[id]`) | Everyone | Full menu, price per person, reviews — decide, then Book |
| Booking form (`/packages/[id]/book`) | Customer | Date, venue, guest count; total is computed by the server |
| About / Contact | Visitor | Company info and contact (contact form is a demo toast, no backend) |
| Login / Register | Everyone | Email + password or Google; account decides which dashboard opens |
| Customer dashboard | Customer | Overview charts, my bookings + status timeline, wishlist, receipt, profile, notifications |
| Manager dashboard | Manager | Own packages CRUD, accept/reject bookings, event progress, calendar, payments, business profile |
| Admin dashboard | Admin | Managers, customers, packages, categories, bookings, transactions/refunds, activity |
| Payment success / fail | Customer | Result pages that only trust server-fetched payment status |
| AI chat widget (every page) | Everyone | Gemini answers from real published packages in the database |
| 404 / Unauthorized | Everyone | Friendly dead-ends instead of broken pages |

## Tester Walkthrough (2 Minutes)

1. Open the live URL → **Packages** → pick **Royal Wedding Feast**.
2. Log in as `customer1@caterpro.com` → book it.
3. Log out, log in as `manager1@caterpro.com` (the owner of that package — see Demo accounts below) → **Bookings** → **Accept**.
4. **Events** → **Start Preparation** → **Start Event** → **Mark Completed**.
5. Log back in as the customer → **My Bookings** → **Pay** (SSLCommerz sandbox) → receipt + review.
6. **Admin** sees the same booking and transaction.

## Tech Stack

Next.js 15 (App Router) + TypeScript, Tailwind CSS, shadcn/ui (Radix primitives), Framer Motion, TanStack Query, react-hook-form, zod, Recharts, sonner, lucide-react, BetterAuth (MongoDB adapter, Google login, JWT plugin with JWKS), MongoDB native driver.

## NPM Packages

- **Dependencies (from `package.json`):** `next`, `react`, `react-dom`, `@tanstack/react-query`, `better-auth`, `mongodb`, `@radix-ui/react-dialog`, `@radix-ui/react-dropdown-menu`, `@radix-ui/react-slot`, `class-variance-authority`, `clsx`, `tailwind-merge`, `framer-motion`, `recharts`, `sonner`, `react-hook-form`, `@hookform/resolvers`, `zod`, `lucide-react`
- **Dev dependencies:** `typescript`, `@types/node`, `@types/react`, `@types/react-dom`, `tailwindcss`, `postcss`, `autoprefixer`, `tsx` (seed script)

## Environment Variables

Names only — values go in `.env.local`. Copy `.env.example` to `.env.local` and fill in your own values. Never commit `.env.local`. `NEXT_PUBLIC_*` values ship to the browser — never put a secret there; everything else is server-only.

| Variable | Purpose |
| :--- | :--- |
| `NEXT_PUBLIC_API_URL` | Express API base, e.g. `http://localhost:5000/api` (production: live server URL + `/api`) |
| `MONGODB_URI` | Atlas connection string incl. database name (same DB as server), server-only |
| `BETTER_AUTH_SECRET` | Long random secret (32+ chars), server-only; production refuses to start without it |
| `BETTER_AUTH_URL` | This app's own origin, e.g. `http://localhost:3000` (production: live client URL, no trailing slash) |
| `GOOGLE_CLIENT_ID` | Google OAuth client ID, server-only |
| `GOOGLE_CLIENT_SECRET` | Google OAuth client secret, server-only |
| `IMGBB_KEY` | ImgBB key for `/api/upload`, server-only |

- **Google authorized redirect URI:**
  - Local: `http://localhost:3000/api/auth/callback/google`
  - Production: `https://<live-client>/api/auth/callback/google`

## Local Setup

Prerequisites: Node.js 18+, a MongoDB Atlas database, and the `caterpro-server` repo running (see its README). Seed order matters: demo users first (here), then the server seed.

```bash
npm install
cp .env.example .env.local   # fill in every value
npm run seed:users           # 3 managers + 2 customers (see below)
# then in ../caterpro-server:  npm run seed
npm run dev                  # http://localhost:3000
