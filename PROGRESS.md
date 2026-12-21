# CaterPro Client — Progress

Rule: one step at a time, only when Sabbir gives it. Tick a box only after the
step is built AND Sabbir's test for it passes. Read PROJECT_CONTEXT.md first.

## Step 0 — Context
- [x] PROJECT_CONTEXT.md + PROGRESS.md created in both repos (2026-12-20)
- [x] Sabbir decision: fresh rebuild to spec (chosen 2026-12-20)
- [x] Payment gateway SSLCommerz + AI provider Gemini (Step 2 env names)

## Step 1 — Foundation (built 2026-12-20, awaiting Sabbir's test)
- Step 1 (client only) built and verified by Muse: npm install, typecheck
  and production build pass. Foundation boxes below stay unticked until
  Sabbir's own test passes.

## Step 3 — Auth (built 2026-12-20, awaiting Sabbir's test)
BetterAuth (MongoDB adapter, email/password + Google, JWT plugin + JWKS),
/login + /register, RoleGuard + middleware, useCurrentUser hook,
seedUsers + makeAdmin scripts, admin create-manager endpoint.
Live-tested by Muse against in-memory MongoDB (login, JWT -> Express
/api/me, role injection blocked, inactive login blocked). Boxes below
stay unticked until Sabbir's own test with Atlas/Google passes.

## Step 5 — Layout (built 2026-12-20, awaiting Sabbir's test)
Root layout with premium sticky Navbar (utility strip, gold-underline active
links, avatar dropdown role-aware, mobile drawer, session skeleton — no login
flash) + charcoal Footer (quick/company links, Dhaka contact info, X/Facebook/
Instagram/LinkedIn SVG icons, newsletter UI-only with zod + toast), custom
404/error/loading, polished /unauthorized, smooth scrolling with
prefers-reduced-motion. Typecheck + build pass; prod curl: / 200 with
navbar/footer, unknown route 404 page. Home sections are Step 6.

## Steps 6+7 — Public pages (built 2026-12-20, awaiting Sabbir's test)
Step 6 home: split hero (layered collage, floating chips with REAL
package/category counts from API — no invented stats), trust strip,
Featured Packages + Popular Categories + Testimonials as async Server
Components (fetch revalidate 60, Suspense skeletons, empty states /
hide-if-none, API-down safe), How It Works (4 steps), Why Choose
(5 benefits), deep-maroon Partner CTA (shared with About).
Step 7: /packages (URL searchParams driven, server-rendered first
page; debounced search, category, price min/max, sort, total count,
pagination, Clear filters), /packages/[id] (gallery, grouped menu by
foodCategory, additional info, manager business card, latest reviews
for that package when present, sticky Book card + mobile bar; guest
-> /login?callbackUrl=/packages/[id]/book, customer -> /book,
manager/admin -> toast only), /about (story/mission/values/real
stats/partner CTA), /contact (RHF+zod; no contact endpoint exists, so
the form honestly opens the visitor's email app prefilled via mailto
+ toast — nothing is faked as sent). Navbar already linked /about +
/contact, no change needed. Verified: typecheck + build pass; prod
curl /, /packages, /about, /contact all 200 with API down (empty
states) and populated against a mock public API (list + detail).
12 editorial Unsplash URLs HEAD-verified 200 (lib/images.ts).
Booking form itself is Step 8; full reviews experience is Step 15.
Boxes below stay unticked until Sabbir's own test passes.

## Step 8 — Booking form + details (built 2026-12-20, awaiting Sabbir's test)
/packages/[id]/book (RoleGuard customer; package fetched server-side;
RHF+zod form: eventType enum select defaulting to package category,
future date with Dhaka-tomorrow min, location, guests with minGuests
validation, special instructions; live estimated total in BDT
labelled estimate — server total final; loading + toast; redirect to
/dashboard/customer/bookings/<id>). BookingDetails reusable component
(package snapshot + grouped menu, date/location/guests/instructions,
price/person + total, timeline stepper incl. rejected/cancelled
terminal state, payment badge with Awaiting Payment, cancel pending
via ConfirmDialog, report-issue dialog for confirmed+ bookings) at
/dashboard/customer/bookings/[id] layout-agnostic with RoleGuard —
Step 9 wraps it in the dashboard shell, redirect never 404s.
Types: Booking/MyBookingsResult/EVENT_TYPES in types/index.ts;
lib/booking.ts Dhaka date + workflow helpers. Verified: typecheck +
production build pass (both routes present); live API test 36/36
against throwaway MongoDB with real BetterAuth JWTs; guest smoke:
book page 200, dashboard booking page redirects to login.
Boxes below stay unticked until Sabbir's own test passes.

## Step 9 — Customer dashboard (built 2026-12-20, awaiting Sabbir's test)
Shared dashboard shell (app/dashboard/layout + components/dashboard/*):
responsive sidebar (mobile drawer), header with profile + notifications
bell (unread badge, dropdown, mark one/all read, polls 45s visible-tab
only), role-based nav config for customer/manager/admin (manager/admin
items defined, pages are Steps 10/11), per-section role guard
(/dashboard/customer/* customer-only etc.), /dashboard redirects by
role. Customer pages: overview (StatCards Total/Pending/Confirmed/
Completed/Total Paid + recent bookings DataTable), packages explore
(search/category/sort/pagination over public /packages, PackageCard
reuse), bookings (status filter, DataTable package/date/guests/amount/
payment+booking status, View, Cancel pending via ConfirmDialog, Report
dialog on confirmed+ bookings, Pay button only completed+unpaid,
Payment History tab from /payments/my), bookings/[id] now inside the
shell, profile (RHF+zod name/image via ImageUpload+URL/phone/address,
PATCH /me, session refetch). Navbar dashboard/profile links role-aware
(customer /dashboard/customer + /dashboard/customer/profile).
TanStack Query everywhere; cancel/report/profile/notifications
invalidate bookings/stats/notifications/me. Pay button is honest
interim UI only: click shows "Online payment is being enabled" toast —
Step 12 wires POST /payments/init. Verified: typecheck + production
build pass (all dashboard routes present); live API test 31/31 against
throwaway MongoDB with real BetterAuth JWTs; guest /dashboard/customer
redirects to login. Boxes below stay unticked until Sabbir's own test
passes.

## Step 10 — Manager dashboard (built 2026-12-20, awaiting Sabbir's test)
Pages under /dashboard/manager (Step 9 shell/nav + manager guard):
overview (8 StatCards: Total Packages, Booking Requests, Confirmed,
Completed, Total Revenue, Completed Awaiting Payment, Revenue
Received, Successful Transactions + pending-requests table with
same-date warning), packages (search + availability filter, DataTable
with Published/Hidden + Featured badges, view-menu modal, edit,
soft-delete ConfirmDialog, pagination), packages/new +
packages/[id]/edit form (RHF+zod, dynamic menuItems useFieldArray
add/remove, ImageUpload cover + gallery up to 8 + per-dish image with
URL fallback, category select from public /categories, visibility +
featured), bookings (status filter, customer/event/date/location/
guests/package/total, same-date warning badge, details modal with
snapshot menu + price, Accept/Reject pending-only via ConfirmDialog
with conflict warning in the dialog), events (upcoming/ongoing/
completed tabs, customer/location/date/guests/package/total, next-step
progress button only + confirm), payments (Revenue Received / Pending
Payments / Successful Transactions cards, transactions table + status
filter + detail modal, completed-awaiting-payment list), profile
(personal + business name/description/image/phone/address,
ImageUpload, PATCH /manager/profile, session refetch). TanStack Query
everywhere; mutations invalidate manager stats/packages/bookings/
events/payments/notifications; skeletons, empty and error states;
DataTable mobile cards. Types added in types/index.ts (ManagerStats,
ManagerPackage(Summary), ManagerBooking, ManagerTransaction,
ManagerPaymentsResult, ManagerProfile). Verified: typecheck +
production build pass (all 8 manager routes present); live API test
80/80 against throwaway MongoDB with real BetterAuth JWTs; guest
/dashboard/manager redirects to login. Boxes below stay unticked
until Sabbir's own test passes.

## Step 11 — Admin dashboard (built 2026-12-20, awaiting Sabbir's test)
Pages under /dashboard/admin (Step 9 shell/nav + admin guard):
overview (6 StatCards Customers/Managers/Packages/Bookings/Completed
Events/Revenue Received + recent-activity feed from activities),
managers (search, authorize-by-email dialog, create-account dialog via
existing POST /api/admin/create-manager with ImageUpload, details
dialog with packages + recent bookings + revenue, activate/deactivate
ConfirmDialog), customers (search name/email, role filter, details,
role select + confirm; own row shows "You cannot demote yourself" —
server also blocks self-demote/self-deactivate), packages (search +
category/visibility/featured filters, manager join, menu details
modal, edit dialog name/description/category/price/minGuests/
additionalInfo/visibility/featured, Publish/Hide toggle, delete
ConfirmDialog), categories CRUD (form dialog name/description/icon/
slug + ImageUpload, package counts, delete confirm; in-use delete
shows the server 409), bookings (search customer name/email; manager/
event-date/status/payment-status/reported filters; details modal with
customer+manager, issue reason/admin note and snapshot menu; reported
badge; flag/cancel/resolve dialogs with admin note), transactions
(status filter tabs, total revenue + successful + pending cards,
detail modal, completed-pending-payments list, refund ConfirmDialog
stating the SSLCommerz gateway refund is manual/sandbox). TanStack
Query everywhere; every mutation invalidates all admin keys +
notifications; skeletons, empty and error states; DataTable mobile
cards. Types added in types/index.ts (AdminStats/Activity/User/
ManagerDetail/Package/Category/Booking/Transaction/RefundResult).
Create-manager route now also logs manager.created to activities.
Verified: typecheck + production build pass (all 7 admin routes
present); live API test 152/152 against throwaway MongoDB with real
BetterAuth JWTs; guest /dashboard/admin/* redirects to login. Boxes
below stay unticked until Sabbir's own test passes.

## Step 12 — Payments UI (built 2026-12-20, awaiting Sabbir's test)
PayButton real handler (completed + unpaid only, sends only
bookingId to POST /payments/init, full-screen spinner overlay
"Redirecting to secure payment", window.location = gatewayUrl,
error toast with server message, overlay clears on error).
/payment/success + /payment/fail (shared PaymentResult component,
Suspense for useSearchParams): tranId/bookingId params are lookup
keys only — status/amount/method/paidAt come from
GET /payments/status/:tranId + booking fetch when logged in, polls
every 2.5s up to ~30s while pending (IPN delay), honest states for
paid/pending/failed/refunded/logged-out/unverifiable, Try Again ->
booking details on fail, links to booking + payment history.
Types: PaymentInitResult/PaymentStatusResult, Transaction
currency/paidAt (customer Payment History + manager Payments shapes
verified against real tx rows in the server live test). Verified:
typecheck + production build pass (/payment/success + /payment/fail
in route list). Real sandbox redirect NOT tested (no store keys).
Boxes below stay unticked until Sabbir's own test passes.

## Steps 13+14+15 — Charts, AI widget, reviews (built 2026-12-20)
Step 13: Recharts via next/dynamic (ssr:false) in
components/dashboard/charts.tsx — monthly revenue/spend bar (admin line),
status pie, top-packages bar, bookings-per-partner bar (admin);
maroon/gold/sage, ChartCard + ResponsiveContainer, loading skeletons,
honest empty states, reduced-motion respected. Wired into customer/
manager/admin overviews; admin gained an Awaiting Payment card.
Step 14: floating AI widget dynamic-imported once in root layout (covers
public + dashboard): chat panel (mobile near-full-screen), suggested
prompts, typing indicator, error + retry, recommendation cards from
server packages[], aria-live/dialog labels, reduced-motion safe.
Step 15: package details reviews section (paginated, average, load more)
replacing the latest-feed filter; write-review form on customer booking
details when completed (star picker, hides after review); bell toasts
new unread notifications arriving on poll (first load seeds silently).
Optional DONE: wishlist heart on package cards + /dashboard/customer/
wishlist page + nav; manager month calendar /dashboard/manager/calendar;
printable receipt /dashboard/customer/bookings/[id]/receipt (print CSS
shows only the receipt) + Receipt button on booking details.
Verified: typecheck + production build pass (new routes in route list).
Real Gemini reply NOT tested (no key) — fallback path live-tested
server-side. Boxes stay unticked until Sabbir's own test passes.

## Step 16 — Audit (run 2026-12-20, fixes applied; see ../AUDIT.md)
Typecheck + production build pass; prod curl: public pages 200,
unknown 404, /dashboard 307 to login, viewport meta present, no
error markers. Code-level responsive/alt/loading-empty-error checks
pass. AA fixes: gold-dark #B9821A->#8A5A0B (3.11->5.50:1 on cream),
sage #5E7F6B->#47624F (4.13->6.24:1), muted text charcoal/50|60 ->
/70, placeholders /40 -> /60, cream+maroon double focus ring
(gold-only was 2.04:1), explicit viewport export. /api/upload:
inactive-user 403 + 20/min/user cap; create-manager: inactive
admin 403. Lighthouse, browser console errors and 375/768/1280
visual checks NOT measured (no headless browser here) — do on the
live deploy, no score claimed. Boxes stay unticked until Sabbir's
own test passes.

## Foundation
- [ ] Next.js App Router + TypeScript scaffold, Tailwind, shadcn/ui themed
      (maroon/gold/cream tokens, radius 12px, Playfair + Inter via next/font)
- [ ] Env: .env.example, .env.local gitignored, no secret in NEXT_PUBLIC_*
- [ ] API client util (Bearer JWT, 401 -> fresh token once -> retry), TanStack
      Query provider, sonner, shared UI (button, cards, skeletons, empty states)
- [ ] BetterAuth client + server config (MongoDB adapter, Google, JWT plugin,
      role input:false), /api/auth/jwks working

## Public pages (Server Components, fetch revalidate, premium polish)
- [ ] Home: hero parallax, featured packages, categories, how it works,
      latest reviews, stats count-up, maroon CTA
- [ ] Packages list: search/filter/sort/pagination, equal-height 4/3 cards
- [ ] Package details: gallery, menuItems by foodCategory, booking entry
- [ ] About / contact / footer (X logo), custom 404 + /unauthorized

## Auth pages
- [ ] Login / register (react-hook-form + zod, Google login, sonner errors)
- [ ] Private-route guard waits for isPending=false; role-based redirects

## Customer dashboard
- [ ] Overview + stats (Recharts, dynamic import)
- [ ] My bookings: list, details, cancel pending (confirm dialog), timeline
- [ ] Book a package: form (future date, minGuests), server-priced total
- [ ] Awaiting Payment state + pay flow (init -> gateway -> result pages)
- [ ] My payments, review after completion, report issue
- [ ] Notifications (poll 45s, visible tab only), profile (PATCH /me whitelist)

## Manager dashboard
- [ ] Overview + stats/charts, profile (business fields)
- [ ] My packages CRUD (menuItems editor, visibility, featured, soft delete)
- [ ] Booking requests: accept/reject; events: progress one step at a time
- [ ] Payments list + details (read-only, can never set Paid)

## Admin dashboard
- [ ] Overview + stats/charts + recent activities
- [ ] Managers: list, authorize/create, activate/deactivate
- [ ] Customers: search, change role
- [ ] Packages: list, update/visibility, delete; categories CRUD
- [ ] Bookings: list, flag/cancel/resolve issue; transactions + refund

## AI + polish + ship
- [ ] AI chat widget (dynamic import, rate-limit aware errors)
- [ ] Responsive tables, loading/empty/error states everywhere, a11y AA pass,
      prefers-reduced-motion, image sizes/blur pass
- [ ] Production build passes; refresh on every route; no CORS/404/504
- [ ] README (setup, env table, routes, test accounts) + .env.example final
- [ ] Sabbir: local commits in parts BEFORE first push (verify required count),
      then push, deploy, live test, submission fields

## Steps 17+18 — Deploy prep + README/submission (built 2026-12-20)
Step 17: BetterAuth cookies now explicit Secure+SameSite=Lax+HttpOnly
in production (advanced.useSecureCookies/defaultCookieAttributes;
local http unchanged), trustedOrigins = [BETTER_AUTH_URL] verified.
.env.example completed with production comments (all 7 vars).
DEPLOY-CHECKLIST.md at rebuild root: Atlas least-privilege user +
network access, Google redirect, SSLC sandbox, Gemini/ImgBB keys,
local commits BEFORE push, push, deploy server (sin1) then client,
fix BETTER_AUTH_URL/CLIENT_URL/JWKS_URL/SERVER_URL/
NEXT_PUBLIC_API_URL to live + redeploy, seedUsers -> seed ->
makeAdmin, full smoke test, index-log watch, troubleshooting map.
Step 18: README rewritten (live-URL placeholder to paste, features
by role, stack, packages from package.json, env names, exact setup
+ seed order + demo accounts CaterPro123, API table, payment/
security notes, quotation-wording note). SUBMISSION-CHECKLIST.md +
COMMIT-PLAN.md (20 client commits with exact git add groups) at
rebuild root. No actual deploy/commit/push — Sabbir's accounts.
Boxes stay unticked until Sabbir's own deploy + smoke test passes.
