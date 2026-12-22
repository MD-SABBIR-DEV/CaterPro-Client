# CaterPro — Catering Service Management Platform (Client)

> **Live URL:** https://caterpro-client-gilt.vercel.app
>
> **Live API:** https://caterpro-server-alpha.vercel.app

CaterPro is a catering service management platform where customers
discover and book catering packages, managers run their packages and
events, and admins oversee the whole platform. This repo is the
Next.js client; the Express API lives in the companion
`caterpro-server` repo.

> Note on "quotation" wording: the assignment mentions a quotation,
> but CaterPro's model is a booking whose total (price per person ×
> guests, computed by the server) is paid online after the event is
> completed, and a printable receipt is provided.

## Features by role

**Public / guest**

- Premium editorial home page (hero, featured packages, categories,
  how-it-works, latest reviews, stats), packages list with
  search/filter/sort/pagination, package details with gallery and
  full menu grouped by food category, about + contact pages
- AI chat widget (Gemini via the server) that recommends real
  packages, custom 404 and unauthorized pages

**Customer**

- Register/login with email + password or Google (BetterAuth),
  profile photo upload (ImgBB, key stays server-side)
- Book a package (future date, minimum guests enforced), my
  bookings with status timeline, cancel a pending booking, report
  an issue, wishlist (save packages)
- Pay online via SSLCommerz after the event completes
  ("Awaiting Payment" → Pay → gateway → success/fail pages that
  only trust server-fetched status), payment history, printable
  receipt, write a review after completion
- Dashboard overview with charts, notifications bell, profile edit

**Manager** (created/authorized by admin only)

- Dashboard overview with revenue/booking charts, business profile
- Package CRUD with menu-item editor, image upload, visibility
  (published/hidden), featured flag, soft delete
- Booking requests: accept/reject; event progress one step at a
  time (preparation → in progress → completed); month calendar
- Payments list + details (read-only — a manager can never mark a
  booking Paid)

**Admin**

- Overview with platform stats, charts and recent activity log
- Managers: list, create/authorize, activate/deactivate
- Customers: search, change role; packages: edit/visibility/delete;
  categories CRUD; bookings: flag/cancel/resolve reported issues;
  transactions list + refund recording

## Page and section guide (what each part is for)

| Page / section                       | Who uses it       | Why it exists                                                                                   |
| ------------------------------------ | ----------------- | ----------------------------------------------------------------------------------------------- |
| Home — Hero + stats                  | Visitor           | Says what CaterPro is in 5 seconds; the numbers are real API counts, not fake                   |
| Home — Featured Packages             | Visitor           | Best packages up front so visitors go straight to booking                                       |
| Home — How It Works                  | Visitor           | Explains booking in 3 steps so nobody is confused                                               |
| Home — Popular Categories            | Visitor           | Browse by event type (Wedding, Corporate, Birthday…)                                            |
| Home — Why Choose + Testimonials     | Visitor           | Trust: reasons to use CaterPro + real customer reviews                                          |
| Home — Partner CTA                   | Catering business | Invites caterers to become managers                                                             |
| Packages (`/packages`)               | Everyone          | All packages with search, category + price filter, sort, pagination                             |
| Package details (`/packages/[id]`)   | Everyone          | Full menu, price per person, reviews — decide, then Book                                        |
| Booking form (`/packages/[id]/book`) | Customer          | Date, venue, guest count; total is computed by the server                                       |
| About / Contact                      | Visitor           | Company info and contact (contact form is a demo toast, no backend)                             |
| Login / Register                     | Everyone          | Email + password or Google; account decides which dashboard opens                               |
| Customer dashboard                   | Customer          | Overview charts, my bookings + status timeline, wishlist, receipt, profile, notifications       |
| Manager dashboard                    | Manager           | Own packages CRUD, accept/reject bookings, event progress, calendar, payments, business profile |
| Admin dashboard                      | Admin             | Managers, customers, packages, categories, bookings, transactions/refunds, activity             |
| Payment success / fail               | Customer          | Result pages that only trust server-fetched payment status                                      |
| AI chat widget (every page)          | Everyone          | Gemini answers from real published packages in the database                                     |
| 404 / Unauthorized                   | Everyone          | Friendly dead-ends instead of broken pages                                                      |

**Tester walkthrough (2 minutes):** open the live URL → Packages →
pick _Royal Wedding Feast_ → log in as `customer1@caterpro.com` →
book it → log out, log in as `manager1@caterpro.com` (the owner of
that package — see Demo accounts below) → Bookings → Accept →
Events → Start Preparation → Start Event → Mark Completed → log
back in as the customer → My Bookings → Pay (SSLCommerz sandbox) →
receipt + review. Admin sees the same booking and transaction.

## Tech stack

Next.js 15 (App Router) + TypeScript, Tailwind CSS, shadcn/ui
(Radix primitives), Framer Motion, TanStack Query, react-hook-form

- zod, Recharts, sonner, lucide-react, BetterAuth (MongoDB adapter,
  Google login, JWT plugin with JWKS), MongoDB native driver.

## NPM packages

Dependencies (from `package.json`): `next`, `react`, `react-dom`,
`@tanstack/react-query`, `better-auth`, `mongodb`,
`@radix-ui/react-dialog`, `@radix-ui/react-dropdown-menu`,
`@radix-ui/react-slot`, `class-variance-authority`, `clsx`,
`tailwind-merge`, `framer-motion`, `recharts`, `sonner`,
`react-hook-form`, `@hookform/resolvers`, `zod`, `lucide-react`.

Dev dependencies: `typescript`, `@types/node`, `@types/react`,
`@types/react-dom`, `tailwindcss`, `postcss`, `autoprefixer`,
`tsx` (seed script).

## Environment variables (names only — values go in `.env.local`)

Copy `.env.example` to `.env.local` and fill in your own values.
Never commit `.env.local`. `NEXT_PUBLIC_*` values ship to the
browser — never put a secret there; everything else is server-only.

| Variable               | Purpose                                                                                              |
| ---------------------- | ---------------------------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_API_URL`  | Express API base, e.g. `http://localhost:5000/api` (production: live server URL + `/api`)            |
| `MONGODB_URI`          | Atlas connection string incl. database name (same DB as server), server-only                         |
| `BETTER_AUTH_SECRET`   | Long random secret (32+ chars), server-only; production refuses to start without it                  |
| `BETTER_AUTH_URL`      | This app's own origin, e.g. `http://localhost:3000` (production: live client URL, no trailing slash) |
| `GOOGLE_CLIENT_ID`     | Google OAuth client ID, server-only                                                                  |
| `GOOGLE_CLIENT_SECRET` | Google OAuth client secret, server-only                                                              |
| `IMGBB_KEY`            | ImgBB key for `/api/upload`, server-only                                                             |

Google authorized redirect URI:
`http://localhost:3000/api/auth/callback/google` locally,
`https://<live-client>/api/auth/callback/google` in production.

## Local setup

Prerequisites: Node.js 18+, a MongoDB Atlas database, and the
`caterpro-server` repo running (see its README). Seed order matters:
demo users first (here), then the server seed.

```bash
npm install
cp .env.example .env.local   # fill in every value
npm run seed:users           # 3 managers + 2 customers (see below)
# then in ../caterpro-server:  npm run seed
npm run dev                  # http://localhost:3000
```

Other scripts: `npm run build` (production build),
`npm run start`, `npm run typecheck` (`tsc --noEmit`),
`npm run make-admin -- you@example.com` (promote a registered user
to admin; log out/in afterwards).

### Demo accounts

| Email                  | Role     | Password      |
| ---------------------- | -------- | ------------- |
| manager1@caterpro.com  | manager  | `CaterPro123` |
| manager2@caterpro.com  | manager  | `CaterPro123` |
| manager3@caterpro.com  | manager  | `CaterPro123` |
| customer1@caterpro.com | customer | `CaterPro123` |
| customer2@caterpro.com | customer | `CaterPro123` |

Each manager only sees bookings for their own packages, so log in
as the manager who owns the booked package to accept it:

- **manager1@caterpro.com:** Royal Wedding Feast, Corporate Lunch
  Deluxe, Kids Birthday Party Pack, Rooftop Grill and Chill
- **manager2@caterpro.com:** Classic Kacchi Biryani Wedding,
  Executive Conference Buffet, Sweet Celebration Dinner, Family
  Gathering Feast
- **manager3@caterpro.com:** Elegant Reception Dinner, Office Dinner
  and Iftar Special, Garden BBQ Night, Homestyle Bangla Family Dinner

**Admin:** register with your own email in the app, run
`npm run make-admin -- you@example.com`, log out and back in.
Admin email/password for submission: fill in
`SUBMISSION-CHECKLIST.md` (kept out of this README on purpose).

## API overview

The client talks to the Express API (`NEXT_PUBLIC_API_URL`) with a
short-lived BetterAuth JWT as `Authorization: Bearer <token>`
(cached 60s, refreshed once on 401). Main areas:

| Area         | Endpoints (under `/api`)                                                                                                                                                                                                                                         |
| ------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Public       | `GET /packages`, `GET /packages/featured`, `GET /packages/:id`, `GET /categories`, `GET /reviews/latest`, `GET /packages/:id/reviews`, `POST /ai/chat`                                                                                                           |
| Auth/profile | `GET/PATCH /me`                                                                                                                                                                                                                                                  |
| Customer     | `POST /bookings`, `GET /bookings/my`, `GET /bookings/:id`, `PATCH /bookings/:id/cancel`, `POST /bookings/:id/report`, `POST /payments/init`, `GET /payments/my`, `GET /payments/status/:tranId`, `POST /reviews`, wishlist, `GET /customer/stats`, notifications |
| Manager      | `/manager/packages` CRUD, `GET /manager/bookings`, `PATCH /manager/bookings/:id/decision`, `GET /manager/events`, `PATCH /manager/events/:id/progress`, `GET /manager/payments`, `GET /manager/stats`, `PATCH /manager/profile`                                  |
| Admin        | `GET /admin/stats`, `/admin/managers`, `/admin/customers`, `/admin/packages`, `/admin/categories`, `/admin/bookings`, `/admin/transactions` (+ refund)                                                                                                           |

Auth endpoints themselves (`/api/auth/*`, incl. `/api/auth/jwks`)
are served by this Next.js app via BetterAuth.

## Payment & security notes

- Money is server-computed only: the client never sends a price or
  total; payment is allowed only for a completed, unpaid booking
  owned by the caller, and "Paid" is set only after server-side
  SSLCommerz validation (see server README).
- Users can never set their own role (`role` is `input:false` in
  BetterAuth); manager accounts are created/authorized by admin.
- Production session cookies are Secure + SameSite=Lax + HttpOnly;
  `trustedOrigins` is exactly `BETTER_AUTH_URL`. Deactivated
  accounts cannot sign in.
- Secrets live only in `.env.local` / Vercel env vars. The only
  public value is `NEXT_PUBLIC_API_URL`.
