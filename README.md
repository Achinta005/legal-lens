# LegalLens

AI-powered legal contract review & analysis platform — Next.js 14 (App Router) + TypeScript + Tailwind + Framer Motion + Shadcn/Radix primitives.

## Setup

```bash
npm install
cp .env.example .env.local
npm run dev
```

## Environment variables

| Variable | Description |
|---|---|
| `NEXT_PUBLIC_API_BASE_URL` | NestJS backend base URL (`https://server.achinta.me/api` or `http://localhost:5000/api`) |
| `NEXT_PUBLIC_PROJECT_NAME` | `legallens` |
| `NEXT_PUBLIC_PROJECT_ID` | `7` |

## Auth model

- Access token: short-lived JWT, kept in memory (Zustand, **not** persisted to localStorage) and attached via the Axios request interceptor in `lib/api-client.ts`.
- Refresh token: httpOnly cookie set by the backend on `/legallens/auth/login`. `AuthProvider` calls `/legallens/auth/refresh` on app load to silently re-hydrate the session.
- `middleware.ts` gates `/dashboard`, `/organization`, `/contracts/*`, `/cross-query` at the edge by checking for the refresh cookie's presence — **update `REFRESH_COOKIE_NAME` in `middleware.ts`** to match whatever the backend actually names that cookie.
- Client-side RBAC: `hooks/use-require-role.ts` (page-level redirect) and `components/auth/role-gate.tsx` (inline conditional UI) both read the role off `useAuthStore`. Roles: `legallens_admin`, `legallens_lawyer`, `legallens_client`, `legallens_guest`.

> Note: middleware-level cookie checks and client-side role gates are UX conveniences only. The NestJS backend must independently enforce auth/RBAC on every endpoint — never trust the frontend as the source of truth for permissions.

## Structure

```
app/
  auth/login, auth/register, auth/verify
  dashboard                    contract list + upload
  organization                 org switcher, member invites
  contracts/[id]               split-screen clause viewer
  contracts/[id]/qa            semantic Q&A chat
  contracts/[id]/compare       template comparison
  cross-query                  multi-contract matter intelligence
components/
  ui/                          Button, Input, Card, RiskBadge, RiskGauge
  layout/                      Sidebar, AppShell, OrgSwitcher
  dashboard/ contracts/ qa/ cross-query/ organization/ auth/
lib/
  api-client.ts                Axios + JWT + refresh interceptor
  services/                    typed API functions per resource
store/
  auth-store.ts                Zustand auth state
types/
  index.ts                     shared TS types
middleware.ts                  edge route protection
```

## Known gaps / next steps

- Wire real Cloudinary-hosted PDF URLs into `DocumentViewer` (currently assumes `contract.fileUrl` is directly iframe-embeddable; for DOCX files you'll want a converted preview URL from the backend).
- Clause bounding-box overlays assume the backend returns `boundingBox` as percentages of page width/height — confirm this against the actual `/legallens/clauses` response shape.
- Add WebSocket or SSE listener for contract status instead of the current 4s polling fallback, if the backend exposes one.
- `middleware.ts`'s `REFRESH_COOKIE_NAME` is a placeholder — set it to match the real `Set-Cookie` name from `POST /legallens/auth/login`.
