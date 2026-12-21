# CaterPro — Project Context (read this + PROGRESS.md every step)

Catering Service Management Platform. Job assignment, graded strictly. Two repos:
`caterpro-client` (this repo) and `caterpro-server`. Muse = senior full-stack
engineer + pair-programmer. Sabbir does accounts/keys/deploy/commits himself.

## Token rules (always)
1. Do ONLY the step Sabbir gives. No extra features, no refactors of finished steps.
2. Output only new/changed files. Never reprint unchanged files. Max 5 lines
   summary + how to test. No long explanations.
3. Reuse components/utils; small typed files; no placeholder/lorem/TODO. Must work.
4. End each step with: (a) what to test, (b) 2-4 suggested git commit messages,
   (c) update PROGRESS.md.

## Stack
- Client: Next.js App Router + TypeScript, Tailwind, shadcn/ui, Framer Motion,
  BetterAuth (MongoDB adapter, Google login, JWT plugin), Recharts, sonner,
  react-hook-form + zod, TanStack Query (dashboard data).
- Server: Express.js (JavaScript ESM), MongoDB native driver, jose (JWT verify
  via BetterAuth JWKS), cors, helmet, zod, express-rate-limit, compression.

## Roles
customer (default on signup) | manager (only admin creates/authorizes) | admin.
Users can NEVER set their own role (BetterAuth additionalFields role: input:false).

## Status enums
- booking.status: pending | confirmed | preparation | in_progress | completed |
  rejected | cancelled
- booking.paymentStatus: unpaid | pending | paid | failed | refunded.
  UI shows "Awaiting Payment" when status=completed && paymentStatus!=paid.
- Event workflow: confirmed -> preparation -> in_progress -> completed
  (forward only, one step at a time).

## Collections
- user (BetterAuth): name,email,image,role,phone,address,isActive; manager extra:
  businessName,businessDescription,businessImage,businessPhone,businessAddress
- categories: name,description,image/icon,slug
- packages: managerId,name,description,categoryId,image,images[],pricePerPerson,
  minGuests,menuItems[{_id,name,description,foodCategory(Appetizer|Main Course|
  Dessert|Beverage|Side),image?}],additionalInfo,visibility(published|hidden),
  featured,isDeleted,createdAt
- bookings: customerId,managerId,packageId,packageSnapshot{name,pricePerPerson,
  menuItems,image},eventType,eventDate,location,guestCount,specialInstructions,
  totalAmount,status,paymentStatus,timeline[{status,at}],
  issue{reported,reason,adminNote,resolved},createdAt
- transactions: tranId(unique),bookingId,customerId,managerId,amount,method,
  status(pending|paid|failed|refunded),gatewayRef,createdAt
- reviews: bookingId(unique),packageId,customerId,rating,comment
- notifications: userId,message,type,read,createdAt
- activities: admin action log (who, action, target, time)

## Money rules (critical)
totalAmount = package.pricePerPerson (from DB) x guestCount, server ONLY.
Client never sends price/total. guestCount >= package.minGuests. eventDate must
be a future date. Booking stores packageSnapshot; packages are soft-deleted, so
editing/deleting a package never alters history. Payment only if
status=completed AND paymentStatus!=paid AND booking belongs to caller.
Managers can never set Paid. Paid only after server-side gateway validation.
Unique tranId per payment; idempotent (no double payment).
Money = integers (BDT). Dates UTC ISO, compared by calendar date in Asia/Dhaka.

## API map (all under /api, JSON)
- Public: GET /packages (q,category,minPrice,maxPrice,sort=price_asc|price_desc,
  page,limit) | GET /packages/featured | GET /packages/:id | GET /categories |
  GET /reviews/latest | POST /ai/chat
- Auth: GET/PATCH /me
- Customer: POST /bookings | GET /bookings/my | GET /bookings/:id |
  PATCH /bookings/:id/cancel (pending only) | POST /payments/init |
  GET /payments/my | POST /reviews | POST /bookings/:id/report |
  GET /customer/stats | GET /notifications, PATCH /notifications/read
- Manager: /manager/packages CRUD | GET /manager/bookings |
  PATCH /manager/bookings/:id/decision (accept|reject) | GET /manager/events |
  PATCH /manager/events/:id/progress | GET /manager/payments |
  GET /manager/payments/:id | GET /manager/stats | PATCH /manager/profile
- Admin: /admin/managers (GET, POST authorize, PATCH :id/status) |
  /admin/customers (search, PATCH :id/role) | /admin/packages (GET, PATCH
  update/visibility, DELETE) | /admin/categories CRUD | /admin/bookings |
  /admin/transactions (GET, GET :id, PATCH :id/refund) |
  /admin/bookings/:id (PATCH flag|cancel|resolve) | /admin/stats
- Payment callbacks: POST /payments/success | /fail | /cancel | /ipn

## Auth
Client: BetterAuth. Express verifies Bearer JWT with jose
createRemoteJWKSet(CLIENT_URL/api/auth/jwks); payload: id,email,role.
Middlewares: verifyJWT, requireRole(...roles), ownership checks.
Always re-check isActive from DB. Verify signature (cached JWKS) + issuer +
audience + expiry; fail closed; on 401 client gets a fresh token once, retries.

## Design identity (fixed)
Premium catering, editorial not template. Palette: Deep Spice Maroon #7A1F2B
(primary), Saffron Gold #E0A526 (accent), Cream #FBF6EE (background),
Charcoal #1F1B1A (text), Sage #5E7F6B (success). Fonts: Playfair Display
(headings) + Inter (body), via next/font. One button style, radius 12px, soft
shadows, equal-height cards, image aspect 4/3. Light theme only, WCAG AA.
Public pages: oversized Playfair headlines (clamp 40-72px, tight tracking),
sections py-24, small-caps gold eyebrow above each heading, thin gold hairline
dividers, alternating cream/white/deep-maroon (CTA) backgrounds, full-bleed real
food/event photos (Unsplash/Pexels, warm tones, next/image sizes + blur,
?w=800&q=75), card hover = lift 4px + image zoom 1.05 + gold underline on title.
Motion (Framer Motion only, no WebGL): fade-up stagger on scroll (once), soft
hero parallax, stat count-up, button press feedback; max 2 patterns site-wide,
0.4-0.7s easeOut, honour prefers-reduced-motion. Dashboards: same tokens, calm
and dense (white cards on cream, no decorative animation). New X logo, not the
Twitter bird. Never lorem ipsum, emoji as icons, or unthemed default shadcn.

## Security (always)
1. Zod .strict() on every body/query/params; whitelist updatable fields, never
   spread req.body into DB (PATCH /me can never change role/email/isActive).
2. Reject non-string query values (no $ operators), escapeRegex in search,
   limit<=24, validate ObjectIds.
3. Ownership INSIDE the DB query (filter by customerId/managerId).
4. Atomic state changes: findOneAndUpdate with expected current status in the
   filter (accept, reject, progress, cancel, pay).
5. JWT as above. 6. express-rate-limit (global + stricter auth/payment-init/AI),
   express.json({limit:'100kb'}), helmet, x-powered-by off, trust proxy on,
   CORS exact CLIENT_URL only. 7. Never trust payment redirects/client flags:
   validate callbacks server-side (val_id, tran_id, amount, currency, store_id);
   partial unique index = only ONE paid transaction per booking.
8. No dangerouslySetInnerHTML; user text length-limited, plain text; image URLs
   https only. 9. Secrets only in server env; NEXT_PUBLIC_* never holds a secret;
   prod errors hide stack traces; never log tokens/card data; secrets never in
   chat, .env never committed, .env.example provided.
10. Log admin actions in activities; show recent activity on admin overview.

## Performance (always)
Mongo indexes for every filter/sort; aggregations start $match on indexed
fields; list endpoints project (no full menuItems in cards) + always paginate;
no N+1 ($lookup); public GET Cache-Control s-maxage=60 + stale-while-revalidate;
compression. Client: Server Components + fetch revalidate for public pages,
client components only for interactivity; TanStack Query for dashboards (cache,
invalidate on mutation); dynamic-import Recharts + AI widget; poll notifications
every 45s only while tab visible.

## UX must-haves
Loading skeletons/spinners, empty states, sonner toasts, confirm dialogs for
delete/cancel, custom 404 + /unauthorized, responsive tables (scroll or cards
on mobile), client+server zod validation, private routes must NOT redirect to
login while session is loading (wait isPending=false), all routes survive
refresh in production, no CORS/404/504 in production.

## Open decisions (do not assume — Sabbir confirms)
- Payment gateway: SSLCommerz (confirmed by Step 2 env names SSLC_*).
- AI provider: Gemini (confirmed by Step 2 env GEMINI_API_KEY).
- Fresh rebuild to spec chosen by Sabbir on Dec 20, 2026. New code lives in
  caterpro-rebuild/; the Dec 18 build stays untouched as backup. Payment
  gateway + AI provider still unconfirmed — do not assume any provider.
- Submission fields/commit counts: verify from the assignment doc before deploy
  (previous record: client 20 + server 12 meaningful commits, local commits in
  parts BEFORE first push, then push, then deploy, then test).
