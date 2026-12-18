<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

# BloodBridge Client — working conventions

Frontend repo for **BloodBridge**. Backend lives in the sibling
`BloodBridge_Server` repo (Express + Better Auth + MongoDB) — never create
server files here, never commit server changes here.

## Stack (do not change)

Next.js 16 (App Router, Turbopack) · **JavaScript only, no TypeScript** ·
Tailwind CSS **v4** (`tailwind.config.js` holds the design tokens, loaded via
`@config` in `globals.css`) ·
shadcn/ui (radix, `components.json`) · Better Auth React client · plain
`fetch` wrapper (`src/lib/api.js`) — no data-fetching libraries.

## Source of truth

1. **Visuals:** the Stitch export `stitch_bloodbridge_healthcare_platform/`
   (17 `code.html` screens, kept **outside** both repos) + canonical tokens
   in `BloodBridge_Server/docs/source/STITCH_DESIGN_SYSTEM.md`.
   Match the export exactly — tokens, spacing, radii, component anatomy.
   Map export classes 1:1 (`bg-surface`, `text-on-surface`, `font-headline`,
   `gap-gutter-md`, `duration-state-change` are already defined).
2. **API:** `BloodBridge_Server/docs/API_ENDPOINTS.md`,
   `AUTHENTICATION_FLOW.md`, `API_RESPONSE_FORMAT.md`,
   `ROLE_PERMISSION_MATRIX.md`, `BUSINESS_LOGIC.md`, `PAYMENT_STRIPE.md`.
3. **Gaps/decisions:** `docs/DESIGN_GAPS.md` in this repo — update it when a
   deviation from the export is needed; never invent visual language.

## Hard rules

- **No mock data.** Lists render from real endpoints only; failures show the
  designed `ErrorState`. (Backend Phase-4 modules may still 404 — that is the
  honest state until they ship.)
- **No secrets in client code.** Only `NEXT_PUBLIC_*` env vars; keys go in
  `.env.local` (gitignored).
- Sessions: Better Auth cookie + in-memory JWT in `src/lib/api.js` — never
  localStorage. Role/status always come from `GET /auth/me` (database), never
  from client state.
- Private routes: wrap with `<PrivateRoute>` (`roles={[...]}` for role gates).
  The backend re-checks everything; guards are UX only.
- Response envelope `{ success, message, data }` via `apiFetch` — throw
  `ApiError`, render its `message`.
- Server-set fields (`role`, `status`, donation `status`, `donorId`) are
  never sent from forms.

## Structure

```
src/app/(public)/…      # login, register, home, search, requests, funding
src/app/dashboard/…     # role-based private area (layout.js = guard + shell)
src/components/         # shared, purpose-built components
src/components/ui/      # shadcn primitives (regenerate with `npx shadcn add`)
src/components/layout/  # PublicHeader, Footer, DashboardShell
src/components/guards/  # PrivateRoute
src/context/            # AuthContext (session restore, sign in/out)
src/lib/                # api.js (fetch wrapper), auth-client.js, utils.js
docs/DESIGN_GAPS.md     # approved deviations from the design export
```

## Commands

```bash
npm run dev    # only when the user explicitly asks
npm run build  # verify before committing a milestone
npx shadcn@latest add <components> -y
```

Conventional commits (`feat(home): …`, `fix(auth): …`, `chore: …`), one per
page/milestone. Never commit `.env.local`, `node_modules`, or `.next`.

