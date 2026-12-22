# BloodBridge Client

Frontend for **BloodBridge**, a blood-donation platform that connects donors with
people in urgent need — search donors, manage donation requests, and fund
life-saving transfusions. Built with Next.js (App Router, JavaScript), Tailwind
CSS, shadcn/ui, and Better Auth against the real BloodBridge REST API.

## Repository links

- **Frontend:** https://github.com/mdnaimhasanofficial-glitch/BloodBridge_client
- **Backend:** https://github.com/mdnaimhasanofficial-glitch/BloodBridge_server

## Features

- **Homepage** — hero, live donation-request highlights, impact stats, contact
  form (wired to `POST /contact`), and an AI chatbot widget (wired to
  `POST /chatbot`; homepage-only by design).
- **Authentication** — email/password registration and login via Better Auth.
  Sessions survive page refresh; role and status are always re-derived from the
  server (`GET /auth/me`), never trusted from the client.
- **Public pages** — donor search with blood-group/district/upazila filters
  (`GET /users/search`, no donor contact details exposed), public pending
  donation-request list with detail modal and `?group=` prefilling, a private
  request detail page with the accept flow, plus per-page SEO metadata,
  sitemap, robots, and a token-styled 404 page.
- **Donor dashboard** — role-aware dashboard home, my donation requests
  (status tabs, search, pagination), and create/edit request forms with a
  district → upazila cascade plus server field-error mapping. Editing locks once
  a request leaves `pending`.
- **Admin & volunteer dashboards** — role-specific overview homes with platform
  stats and activity feeds, plus user management, donation-request moderation,
  and volunteer request actions.
- **Funding** — `/funding` starts a real Stripe Checkout session through
  `POST /api/v1/funding/create-session` and lists the signed-in user's funding
  history from `GET /api/v1/funding?page=&limit=`. Success/cancel pages only
  reflect the redirect; final status is confirmed server-side by the Stripe
  webhook.
- **Responsive layout** — mobile drawer navigation, responsive grids, and
  horizontally scrollable tables across phone, tablet, and desktop.

## Technologies

- [Next.js 16](https://nextjs.org/) — App Router, React Server Components, partial prerendering
- [React 19](https://react.dev/) with JavaScript (no TypeScript)
- [Tailwind CSS v4](https://tailwindcss.com/) + design tokens from the Stitch design system
- [shadcn/ui](https://ui.shadcn.com/) on Radix UI primitives
- [Better Auth](https://www.better-auth.com/) client for session management
- [Sonner](https://sonner.emilkowaldski.dev/) for toasts
- ESLint (`eslint-config-next`)

## Environment variables

Create `.env.local` (gitignored) from `.env.example` — frontend-only `NEXT_PUBLIC_*` values:

```bash
# Base URL of the BloodBridge backend (required; no /api/v1 suffix).
# Production builds fail fast if this is missing/invalid/non-HTTPS (or localhost on Vercel).
NEXT_PUBLIC_API_URL=http://localhost:5000

# Optional: ImageBB public key for register/profile avatar uploads.
# When unset, the avatar picker shows an "unavailable" notice and no upload is
# attempted (there is no image-URL fallback field).
NEXT_PUBLIC_IMGBB_KEY=

# Optional: public site origin for canonical URLs, sitemap, robots and OG.
# Defaults to http://localhost:3000 locally; Vercel deployment URL is used as a
# fallback on Vercel. Set explicitly for custom domains.
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

No secrets ever live in this repository — Stripe, database, and Better Auth
keys belong exclusively in `BloodBridge_Server/.env`.

## Installation

```bash
git clone https://github.com/mdnaimhasanofficial-glitch/BloodBridge_client.git
cd BloodBridge_client
npm install

# create .env.local (see Environment variables above)

npm run dev     # http://localhost:3000 — backend runs on http://localhost:5000
npm run build   # production build
npm start       # serve the production build
npm run lint    # ESLint
```

## Deployment (Vercel)

The project is Vercel-ready — a standard Next.js build with no custom
deployment config required:

1. Import this repository in Vercel (framework preset: **Next.js**, auto-detected).
2. Set `NEXT_PUBLIC_API_URL` (required, backend origin with `https://`, no
   `/api/v1` suffix), `NEXT_PUBLIC_SITE_URL` (your deployed frontend origin for
   canonical/sitemap/robots) and optionally `NEXT_PUBLIC_IMGBB_KEY` under
   **Project → Environment Variables**. Changes to `NEXT_PUBLIC_*` require a
   redeploy.
3. Deploy. Production builds fail fast if `NEXT_PUBLIC_API_URL` is missing,
   malformed, non-HTTPS, or points to localhost on Vercel.

**Live URL (placeholder):** `https://<your-app-name>.vercel.app`
_(replace with the actual URL after the first deployment — none is configured yet.)_

Node.js **22 or newer** is required (`engines` in `package.json`). A complete
deployment, domain, rollback, and post-deploy checklist for the backend +
frontend + Atlas is in
[`BloodBridge_Server/docs/DEPLOYMENT_GUIDE.md`](../BloodBridge_Server/docs/DEPLOYMENT_GUIDE.md).

Cross-origin note: the frontend calls the backend with `credentials: "include"`,
so the deployed backend must allow the Vercel origin in its CORS configuration
(exact `CLIENT_URL`) and, in production, issues `HttpOnly; Secure;
SameSite=None` Better Auth session cookies.

## Documentation

- **API contract:** `BloodBridge_Server/docs/API_ENDPOINTS.md` (sibling backend repo)
- **Design source:** the Stitch export `stitch_bloodbridge_healthcare_platform/`
  (kept outside this repo) — 17 screens of `code.html` plus tokens from
  `BloodBridge_Server/docs/source/STITCH_DESIGN_SYSTEM.md`
- **Design gap decisions:** [`docs/DESIGN_GAPS.md`](docs/DESIGN_GAPS.md)
- **Working conventions:** [`AGENTS.md`](AGENTS.md)
