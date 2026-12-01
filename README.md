# Learnova Web — UI Sprint

A responsive Next.js UI foundation for Learnova, an AI-powered personalized learning platform.

## Included
- Responsive application shell with sidebar and mobile navigation
- Dashboard with learning plan, course progress, recommendations and weak topics
- Discover page with category filters and course cards
- AI Tutor workspace with explanation modes and interactive local demo
- My Learning, Roadmaps, Practice, Progress, Profile and Admin pages
- Login, registration and onboarding UI
- Reusable UI components and typed mock data

## Requirements
- Node.js 20+
- npm 10+

## Run locally
```bash
npm install
cp .env.example .env.local
npm run dev
```
Open http://localhost:3000.

## Quality checks
```bash
npm run typecheck
npm run lint
npm run build
```

## Routes
- `/` landing page
- `/login`, `/register`
- `/onboarding`
- `/dashboard`
- `/discover`
- `/my-learning`
- `/ai-tutor`
- `/roadmaps`
- `/practice`
- `/progress`
- `/settings`
- `/admin`

## Integration notes
This sprint uses local mock data and client-side demo interactions. It does not yet authenticate users or persist progress. Replace `src/lib/mock-data.ts` and the demo handlers in `src/app/ai-tutor/page.tsx` with API service calls in the backend integration sprint. Never put model-provider secrets in browser code.


## Sprint 4 — API integration

Set `.env.local`:

```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:8000/api/v1
```

The frontend now calls the FastAPI registration, login, current-user, onboarding and profile endpoints. The access token is stored in browser localStorage for this MVP, and workspace routes verify the token against `/users/me` before rendering. Logout clears the local session.

Run the API first (port 8000), then the frontend (port 3000). Make sure the backend `CORS_ORIGINS` includes `http://localhost:3000`.

**Security note:** localStorage token storage is a development/MVP integration choice. Before production, move authentication to secure, HttpOnly, SameSite cookies through a backend-for-frontend layer, add refresh-token rotation/revocation, and configure HTTPS. Dashboard learning cards and metrics are still sample UI data; they are not yet backed by learner progress APIs.
