# Design Gaps & Decisions — BloodBridge Client

Source of truth for visuals: the Stitch export
`BloodBridge/stitch_bloodbridge_healthcare_platform.zip` (17 screens of
`code.html`, extracted **outside** both repos). Canonical tokens:
`BloodBridge_Server/docs/source/STITCH_DESIGN_SYSTEM.md`.

This file records every gap between the export, the assignment, and the
implemented UI. Nothing here was invented silently — each row is an approved
decision. G-numbers follow
`BloodBridge_Server/docs/source/STITCH_FIGMA_DESIGN_REFERENCE.md`.

| # | Gap | Decision (approved) |
|---|---|---|
| G1 | Sticker-sheet component files absent from ZIP | No action — component markup exists inside each `code.html` |
| G2 | Logged-in public navbar not exported | Composed from design tokens: Home · Donation Requests · Search Donors · **Funding** (assignment §5) + avatar dropdown (Dashboard · Profile · Logout). Logged-out state stays exactly as exported. |
| G3 | Admin & volunteer have no Profile entry point | Topbar avatar pill (which already links to Profile on the donor screen) is used for **all roles** → `/dashboard/profile`. No new sidebar items — sidebar nav matches each export. |
| G4 | No mobile/tablet frames; chatbot widget only on homepage | Responsive behavior via Tailwind breakpoints as the exports do. **Chatbot widget: homepage only** (user decision, matches export). |
| G5 | Search pre-search default state not exported | Composed minimal: search form defaults (O-, Dhaka, All Upazilas) + centered "Ready to Search Verified Donors" hint card. No results request is made until Search Donors is clicked. |
| G6 | Volunteer filter tabs lack "Canceled" | **Follow the export** (All · Pending · In Progress · Done) in `VolunteerRequests`. Canceled items are still visible under "All". Revisit only if asked. |
| G7 | Admin All Users table has no pagination | **Add** the standard design pagination (`Previous | n | Next`) — backend supports `page/limit`, and every other table has it. |
| G8 | Notifications bell has no API/assignment counterpart | **Omitted** (user decision). No fake badge counts, no invented API. |
| G9 | No exported loading/error/validation states | Loading → `LoadingState`/`Skeleton`; failure → `ErrorState` with the server's safe message; validation → `ERROR_HANDLING.md` rules. All styled from design tokens. |
| G10 | "Preview Empty State" button is Stitch tooling chrome | Ignored — not app UI. |
| G11 | Funding presets in USD; Stripe vs SSLCommerz unresolved | USD presets kept as designed; payment provider = **Stripe test mode** pending server `OPEN_QUESTIONS.md` Q1. Success/cancel pages show a message only — status is never set client-side. The export's hardcoded funding figures/stats and client-side row injection are not shipped (see Funding page notes). |

## Additions beyond the export (design-consistent, flagged)

| Addition | Why |
|---|---|
| `/funding/success` and `/funding/cancel` pages | Stripe Checkout `success_url`/`cancel_url` targets (PAYMENT_STRIPE.md). Message-only pages; not in the export. |
| Blocked-account and Access-Denied screens (in `PrivateRoute`) | Backend-driven states (`status: blocked`, role gate) have no exported frame. Simple centered card using existing tokens. |
| Logged-in mobile drawer in the public header | G2 has no mobile frame; drawer reuses the exported mobile-drawer markup. |
| Free-text input + Send button in the chatbot panel | User-requested chat requirement (message input/send). The export only shows suggestion buttons; the composer uses the existing input/button tokens. |
| Error bubble style + Try again action in the chatbot panel | Export only shows success replies; failures use the `danger-container` token pair (G9) and retry the last question without duplicating the user message. |

## Homepage (screen 1) notes

- **Chatbot:** the export panel has 4 suggestion buttons with hardcoded JS
  answers; those answers are **not** shipped. Suggestions and free-text
  questions are sent to the real `POST /api/v1/chatbot` (user-requested
  message input + Send button, styled with the existing input/button tokens).
  The panel shows the user's questions, AI replies, a loading state, an error
  bubble with Try again, and the empty conversation state (greeting +
  suggestions). Input is trimmed and capped at 500 characters (matching
  `VALIDATION.md`); submissions are locked while a request is in flight.
  No conversation history endpoint is documented, so messages stay in
  component memory and reset on page refresh. The endpoint is public
  (`auth: false`), so no auth-expiry flow applies. Real answers require
  `AI_API_KEY` on the server; missing/failed providers show the honest safe
  error message from the API (never fabricated answers).
- **"Latest Pending Requests"** cards are wired to
  `GET /api/v1/donations/public` (first 3, newest first) — the export shows
  static example cards, real data replaces them (loading/error/empty states
  in place; designed error state until backend Phase 4 ships).
- **Hero / availability / impact statistics** are live from
  `GET /api/v1/stats/public` (aggregate counts only, no PII): hero cards
  (Verified Donors = active donors/volunteers; Lives Supported = `done`
  requests; Active Requests = pending + inprogress), the Live Network Pulse
  (pending requests), all 8 blood-group donor counts, and the impact cards
  (completion rate, total requests, districts with active donors). One shared
  client poller refreshes every 15 seconds and on tab visibility/focus, with
  `—` placeholders while loading. The export's hardcoded figures (14,820,
  384, 98.4%, etc.) are no longer shipped.
- **Contact card email** displays the real coordinator mailbox
  `mdnaimhasan.official@gmail.com`; the form posts to `POST /api/v1/contact`,
  which stores the message and emails the coordinator via SMTP when
  credentials are configured on the server.
- **Login left-panel figures** ("Verified Donors", "Districts Active") use
  the same live `/api/v1/stats/public` data instead of the export's hardcoded
  14,820 / 64.
- **Hero controls:** the primary CTA is "Become a Donor" → `/register`
  (export "Join as a donor") and the secondary CTA is "Search Donors" →
  `/search` per assignment §5 (the export's secondary button was labelled
  "Find Blood Donors" and pointed at donor requests). Availability cards link
  to `/donation-requests?group=XX`; that page now reads `?group=` and
  prefills the blood-group filter from the query string.
- **Hero and editorial images** are local WebP assets in `public/`
  (`hero-donor.webp`, `editorial-community.webp`, `login-donation.webp`)
  rendered with `next/image` (priority + blur placeholder where above the
  fold). The Stitch export URLs were expiring `lh3.googleusercontent.com`
  placeholders that now return an HTML error page, not an image — local
  optimized assets replace them without changing the layout.
- **SEO/accessibility:** home + route layouts export per-page metadata and
  canonical URLs; `sitemap.js` and `robots.js` expose public routes and
  disallow `/dashboard`, `/api/`, `/donation-requests/` (private details);
  `not-found.js` renders a token-styled 404 in the public chrome; public
  layout adds a skip link + `main#main-content` landmark.
- **Shared chrome:** every public page gets the full exported
  header/footer shell; the register export shows a compact 2-line footer and
  the login export shows no chrome at all (standalone split screen) — the
  shared shell is used on both for consistency (recorded deviation). The
  login split-screen itself is kept 1:1 inside that shell.
- **Districts/upazilas:** the exports showed 5 sample districts and city
  thanas (Dhanmondi, Mirpur…) as the "upazila" options — not functional for
  the other 59 districts. Replaced with the assignment's own resource
  (line 271: nuhil/bangladesh-geocode, MIT): **64 districts / 495 official
  BBS upazilas** in `src/lib/bangladesh.js`. Same selects, same design —
  only the option lists are complete.

## Search page (screen 3) notes

- **Donor cards never show contact details.** The export's cards listed
  phone/email, but `GET /users/search` deliberately exposes only
  `id, name, image, bloodGroup, district, upazila` (BUSINESS_LOGIC.md —
  public privacy rule). The two info rows were adapted to truthful content
  ("Active verified network donor" + location) using the same tokens.
- **"Contact Donor" → `/#contact`** (the coordinator contact desk). There is
  no donor-contact endpoint; the export itself uses the wording "Contact via
  Coordinator Desk". Label kept from the export.
- Error frame for the search call uses the shared `ErrorState` (G9) — the
  export has no error state for this screen.
- **Filters and states:** changing blood group, district, or upazila resets
  previous results to the initial state (no stale donors under new filter
  values), and district changes reset upazila to "All Upazilas". All selects
  disable while a search is in flight; the form only calls
  `GET /users/search` on submit, never on load or filter change.
- **Privacy note:** results include a token-styled note that donor contact
  details are never published; no contact fields are requested from the API.
  Result portraits use `loading="lazy"`/`decoding="async"`.
- **Eligibility wording:** the approved schema has no donor availability or
  cooldown field, so cards say "Active verified network donor" only for the
  documented active-account restriction (admins and blocked accounts are
  excluded by the backend).
- A visually hidden `role="status"` live region announces loading, result
  count, empty, and error states for assistive technology.

## Public requests page (screen 5) notes

- **Detail modal kept as exported** (not a redirect to the details page):
  `GET /donations/:id` requires a session, so public visitors would hit the
  login wall. The modal CTA follows the export for guests
  ("Login to Respond" → `/login`); signed-in users see a composed
  "View Full Details" → `/donation-requests/:id` (same tokens, no new
  visuals).
- **Blood group + district** filters are sent to the server
  (`?bloodGroup=&district=` — supported by the endpoint); the
  "Recipient or upazila" box filters the loaded list client-side because the
  API has no text-search parameter. The page also accepts the homepage's
  `?group=XX` deep link and prefills the blood-group select from it.
- The modal's **Hospital row renders only when the API returns it** —
  the public endpoint deliberately omits `hospitalName`, so guests see
  date/time only (row hidden, not faked).

## Request details page (screen 6) notes

- **Private page** (assignment §7): wrapped in `PrivateRoute` inside the
  public chrome — guests bounce to `/login?next=…` and return after sign-in.
- **Data-only adaptations** (fields the schema never stores):
  recipient age ("Age 34"), requester phone number, and the
  "Family Coordinator" relationship label are dropped — rows are not faked.
  `Request #BB-xxxx` is composed from the real `_id` suffix (design shows a
  reference number with no API counterpart).
- **Own-request state:** the backend 403s self-accept, so the Donate button
  is replaced with a composed "You created this request" note (no exported
  frame — tokens only).
- **Status controls:** while `inprogress`, the assigned donor, an admin, or a
  volunteer can Mark as Done / Cancel Request from this page (each asks for
  confirmation and calls `PATCH /donations/:id/status`). Other viewers see the
  status pill only. Requester-owned lists pass `canStatus={false}` to
  `RequestsTable` because the backend 403s a requester updating their own
  request; the donor's own request instead shows "You created this request".
- **Confirmed banner** shows only when the current user is the assigned
  donor (or just confirmed); other viewers rely on the status pill. The
  eligibility and confirmation copy say the donor is assigned/reserved rather
  than claiming notifications were sent — no notification system exists (G8).
- Status pill uses the shared `StatusBadge` with the export's label
  "Pending Match" while pending (label prop override).

## Dashboard homes (screens 7–9) notes

- **Donor home:** the export's "Preview Empty State" button is a design
  demo toggle — not shipped. Per the assignment (§4.1) the whole Recent
  Donation Requests section is **hidden** when the donor has no requests,
  so the export's empty-state card never renders.
- **Edit button only on pending rows.** The export shows Edit on completed
  rows too, but the API 409s edits after acceptance (OPEN_QUESTIONS Q4) —
  a button that always fails is worse than a hidden one.
- **Stat cards** use the real `GET /dashboard/stats` values; the design's
  sub-lines ("+4.8% this month", "312 verified contributors",
  "128 currently pending") have no API counterpart and are dropped rather
  than faked. "Total Donors" label kept — the assignment words the card
  "total user(Donors)".
- **Weekly analytics chart = design content.** No analytics endpoint exists
  in the contract, so the Nov–Dec series ships exactly as exported (same
  rationale as the homepage impact stats). Fabricated count tooltips from
  the export were dropped; only the exported bar heights remain.
- **Per-role exports followed:** the admin export has Recent Requests +
  Recent Users cards, the volunteer export has neither (though the
  assignment calls the volunteer home "the same page") — each export is
  built as drawn. Recent Users is admin-only anyway (`GET /users` scope).
- **Recent Users pill:** status first (Blocked), then role pill for
  volunteer/admin in the export's tertiary container (only a "Volunteer"
  sample exists in the export; "Admin" composes the same style).
- **Topbar home titles** are role-specific per export: "Admin Overview",
  "Volunteer Overview", "Dashboard Home" (donor).
- **"View All My Requests"** sits in the card header (export placement)
  rather than below the table as the assignment words it — same link,
  design's position.

## My Donation Requests (screen 8) notes

- **Table content follows the assignment, not this export.** The assignment
  (§8) asks for "the same content as the recent donation request section
  table in the Dashboard Home Page", so the page reuses the home's
  `RequestsTable` (8 columns incl. Donor Info + Done/Cancel/View/Edit/Delete
  actions). The export's simplified 6-column table (merged "Date & Time"
  column, no Donor Info, View/Edit-only text buttons) is not followed.
- **Search is client-side over the loaded page.** `GET /donations/mine`
  accepts `page`, `limit`, `status` but has no search parameter; the input
  filters the rows the current page returned (same approach as the public
  requests page).
- **FilterTabs / Pagination restyled** to these exports' actual look
  (solid-primary rectangular tabs; "Showing X–Y of N requests" +
  Previous/pages/Next with a ≤7-page window). Both components were unused
  foundation pieces until this page.
- Edit remains pending-only (backend 409 per Q4) even though this export
  shows Edit on an in-progress row.
- **Done/Cancel hidden on own requests.** The assignment's table includes
  Done/Cancel actions and the export shows them on an in-progress row, but
  the backend only allows the assigned donor/admin/volunteer to change status
  and 403s the requester (who cannot accept their own request). The shared
  `RequestsTable` therefore defaults `canStatus` to `false`; own-request views
  (Donor Home, My Donation Requests) keep Edit/Delete/View only, while the
  staff All Donation Requests page opts in.

## Create Donation Request (screen 9) notes

- Export markup followed 1:1 (three numbered sections, readonly requester
  fields, Cancel/Submit row). The export's district/upazila dropdowns list
  5/4 sample options — the page uses the real 64 districts / 495 upazilas
  from `lib/bangladesh.js` (same as register/search).
- No status input exists (assignment §9: server forces `pending`), and no
  requester id/name/email is sent — the server derives them from the
  session.
- Error states aren't designed in the export: 422 zod failures render as
  inline field messages (`errors[]` from the envelope) plus a banner;
  other failures (403 blocked, network) use the banner. Success shows a
  toast then routes to My Donation Requests.

## Edit Donation Request (screen 10) notes

- Create and Edit share one `DonationRequestForm` — the exports are the
  same three sections with prefilled values and a different submit label.
- The export's subtitle hardcodes "Request #BB-2048"; the page composes
  the real reference from the `_id` suffix (same rule as the details page).
- The export only shows the pending-state form. Because the API 409s edits
  once a request is accepted (Q4), loading a non-pending request renders a
  locked notice ("This request can no longer be edited" + status-specific
  reason + View Details / Back to My Requests) instead of the form; a 409
  that arrives mid-submit toasts, reloads, and lands on the same notice.
- Build note: this is the first dynamic `/dashboard/*` route, so the
  dashboard layout now wraps guard + shell in `<Suspense>` (URL-data hooks
  can't resolve while prerendering a dynamic route — Next instant-navigation
  rule). Static dashboard pages are unaffected (their hooks resolve at
  build); the route ships as Partial Prerender like the public details page.

## Volunteer Dashboard (screens 16–17) notes

- Built from the volunteer exports, not the admin ones: the topbar shows the
  "Volunteer Access" pill (volunteer role only) and the All Donation Requests
  page (`src/components/dashboard/VolunteerRequests.jsx`) opens with the
  "Volunteer Permissions" info banner and the "Donation Status Coordination"
  heading.
- Screen 17's table has only Update Status + View (no Accept/Edit/Delete).
  The select renders all four statuses as drawn, but only
  `inprogress → done | canceled` is selectable — the backend rejects every
  other transition (BUSINESS_LOGIC rules 13–14), so rows in any other state
  keep a disabled select.
- Filter tabs omit "Canceled" per the export (gap G6); canceled rows still
  appear under "All". Pagination is kept on the table (backend returns
  10/page) even though the export has no pagination frame.

## Funding page (screen 7) notes

- **Private page** wrapped in `PrivateRoute` inside the public chrome —
  guests bounce to `/login?next=%2Ffunding` and return after sign-in; blocked
  accounts see the shared blocked-account screen.
- **Wired to the live backend:** the table reads
  `GET /api/v1/funding?page=&limit=10` (real server-side pagination and
  newest-first order) with loading/empty/error/retry states. Give Fund posts
  `{ amount }` to `POST /api/v1/funding/create-session` and redirects the
  browser to the returned Stripe Checkout `url`. Payment status is never set
  client-side; success/cancel pages only display a message, and the real
  `pending → succeeded/failed/canceled` status appears on `/funding` after
  Stripe's signed webhook reaches the server.
- **Presets and limits:** `$25 / $50 / $100 / $250` presets kept from the
  export; amount input accepts USD with minimum `$0.50` (approved
  `VALIDATION.md` / Stripe minimum) instead of the export's `min="5"`, max
  `$100,000`, in cents. Submit disables while requesting and shows safe API
  errors (blocked, rate-limited, Stripe unavailable).
- **Table additions:** the export's three columns (Contributor name, Fund
  amount, Funding date) are kept and `Status` is added (required by
  `API_ENDPOINTS.md`), plus a Details modal showing the safe API fields
  (`id`, timestamps, status). `StatusBadge` now recognizes the funding
  statuses `succeeded` and `failed`.
- **Summary cards are honest placeholders:** the export's three cards (Total
  Funding Raised / Total Contributors / Emergency Drives Funded) are shown
  with `—` captions because no documented funding statistics API and no
  "emergency drives" model exist; the export's hardcoded figures and
  client-side "add amount to total" JS are not shipped. `totalFunding` is
  available only on the admin/volunteer dashboard via
  `GET /api/v1/dashboard/stats`.
- **Success/cancel targets:** `PAYMENT_STRIPE.md` routes Checkout back to
  `/funding/success?session_id=…` and `/funding/cancel`; both pages are
  message-only and never mutate status.
- **Date formatting:** ISO timestamps from the API are formatted in the
  viewer's local timezone (`formatIsoDate`/`formatIsoDateTime` in
  `src/lib/datetime.js`).

## Known data-source states

Public pages are wired to the live backend modules (users search, public
donations, contact, chatbot) and show real loading/empty/error states from the
API — never mock data. The Funding page is now wired to the live funding
module, so the logged-in header's Funding link resolves to a real page;
success/cancel pages are message-only by design.
