# BloodBridge Client

Frontend for the BloodBridge blood-donation platform — Next.js (App Router,
JavaScript), Tailwind CSS, shadcn/ui, Better Auth.

- **Backend:** sibling repo `BloodBridge_Server` (Express + MongoDB + Better
  Auth). API contract: `BloodBridge_Server/docs/API_ENDPOINTS.md`.
- **Design source:** the Stitch export `stitch_bloodbridge_healthcare_platform/`
  (kept outside the repo) — 17 screens of `code.html` + tokens from
  `BloodBridge_Server/docs/source/STITCH_DESIGN_SYSTEM.md`.
- **Gap decisions:** [`docs/DESIGN_GAPS.md`](docs/DESIGN_GAPS.md).
- **Working conventions:** [`AGENTS.md`](AGENTS.md).

## Getting started

```bash
npm install
npm run dev     # http://localhost:3000 (backend runs on :5000)
npm run build   # production build check
```

Environment (`.env.local`, gitignored):

```
NEXT_PUBLIC_API_URL=http://localhost:5000
NEXT_PUBLIC_IMGBB_KEY=        # register avatar upload (optional)
```

No secrets ever live in this repo — Stripe/DB/Better Auth keys stay in
`BloodBridge_Server/.env`.
