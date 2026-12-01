# TroubleshootAI frontend – backend integration notes

The TroubleshootAI React app (React, TypeScript, Vite, Tailwind, React Router, Lucide) replaced the previous
MUI/Redux frontend. Pages are still a prototype backed mostly by client-side demo data; this file records where
the UI and the FastAPI backend (`backend/`) do **not** yet line up. Nothing below is wired up yet.

## Changes made during integration (config only, no UI changes)
- API base URL defaults to same-origin (`""`); `/api`, `/health`, `/ws` are proxied by Vite in dev (`vite.config.ts`)
  and by NGINX in production (`nginx.conf`). Set `VITE_API_BASE_URL` only for a cross-origin API.
- `uploadEvidence` uses the shared API base URL instead of a hard-coded `http://localhost:8000`.
- Added `vitest` + `src/services/api/apiClient.test.ts` so the CI `npm test` step has something to run.
- Kept the deployment files from the old frontend: `Dockerfile`, `nginx.conf`, `.dockerignore`, `.gitignore`, `.env.example`.

## API contract gaps
| Frontend expects | Backend actually has |
|---|---|
| `POST /api/v1/investigations` (`title, service, description, time_range, recent_changes, source`) | No investigations API. Closest: `POST /api/v1/incidents` (`service, title, severity P1–P4, description`) then `POST /api/v1/incidents/{id}/analyze` |
| `GET /api/v1/investigations/{id}` → `InvestigationDetails` with `agents[]` (string id) | `GET /api/v1/incidents/{id}` (integer id), `GET /api/v1/incidents/{id}/rca`, `GET /api/v1/agents/workflows/{incident_id}` |
| `POST /api/v1/investigations/{id}/files` (multipart evidence) | No file/evidence upload endpoint |
| Investigation events (`agent.started`, `investigation.progress`, …) | Socket.IO server at `/ws` (JWT required); no client implemented in this frontend |
| Chat page (local demo) | `POST /api/v1/chat` `{message, session_id}` → `{session_id, answer, sources, suggested_actions, llm_used}`; `GET /api/v1/chat/{session_id}` |
| Knowledge Base page (demo data) | `POST /api/v1/knowledge/search`, `GET/POST/DELETE /api/v1/knowledge/documents` |
| Templates, Settings | No backend endpoints |

## Authentication
The backend protects its API with JWT bearer tokens (`/api/v1/auth/login`, `/auth/refresh`, `/auth/sso/entra`, role
checks via `require_role`). This frontend has no login page and `apiClient` sends no `Authorization` header, so real
API calls will return 401 until auth is added.

## Features of the previous frontend not present in this one
Login / Entra SSO, change password, alerts, service health dashboard, analytics/KPIs, RCA timeline and feedback,
remediation approvals, executions and tickets, deployments, audit log, user management, live Socket.IO updates.
The backend endpoints for these are unchanged. The old code is in git history (commit `a93fb38`).

## Other notes
- `src/styles.css` imports Google Fonts, but the NGINX Content-Security-Policy only allows `'self'` for styles/fonts,
  so production falls back to system fonts. Self-host the fonts or widen the CSP.
- The repository root `README.md` still describes the old MUI frontend.
- `src/features/templates/page/Template.tsx` is an empty file (unused; routing uses `investigations/pages/Templates.tsx`).
