# HELLO 2027

A Next.js 16.5.3 App Router celebration site.

## Local development

1. Install dependencies with `npm ci --include=dev`.
2. Copy `.env.example` to `.env.local`.
3. Set `NEXT_PUBLIC_APP_URL=http://localhost:3000`.
4. Run `npm run dev` and open <http://localhost:3000>.

## Render frontend

Deploy this repository as a Render **Node Web Service**, not a static site. The Next.js server handles the App Router and server-rendered routes.

| Render setting | Value |
| --- | --- |
| Root directory | Repository root |
| Build command | `npm ci --include=dev && npm run build` |
| Start command | `npm start` |
| Node.js | Render currently defaults to `26.15.1`; optionally pin `NODE_VERSION=26.15.1` in the service environment. |
| Health check path | `/` |

The build must include dev dependencies: TypeScript and `@types/node` are needed by Next.js during its production build. The Tailwind Turbopack loader is a production dependency so it is available to the configured build. Do not use a production-only install for the build.

Render supplies `PORT`; do not hardcode a port. The existing `start` script runs `next start`. Set `NEXT_PUBLIC_APP_URL` to the exact assigned Render service URL (HTTPS, no trailing slash) in the Render environment before building so sitemap and robots metadata use the production URL.

The repository also contains a historical `netlify.toml`; Render does not use it. No Render Blueprint is included because this repository is frontend-only and the existing Render service should be configured in its dashboard rather than creating a duplicate service.

## Existing functionality and integration limits

The source contains the frontend only. There are no backend API routes or separate server, authentication/session implementation, MongoDB operations, Cloudinary upload implementation, or Socket.IO client/server. Do not create a second Render backend service from this repository.

The existing browser-side experiences remain local to the user's device:

- Greeting design, templates, local drafts, browser photo selection/editing, PNG/JPG export, and share links.
- Wish Wall entries and moderation, resolutions, and time capsules using browser storage.
- Memory Lane photos/videos using temporary browser object URLs.
- Party Lounge messaging between tabs in the same browser via `BroadcastChannel`.
- Countdown, world celebration, fireworks, sound, and personality quiz.

Greeting links encode design text/settings in the URL; they do not upload photos or persist designs on a server. The greeting studio's local suggestion is not AI-generated. MongoDB, Cloudinary, authentication, and cross-device Socket.IO features are not connected in this repository.

No backend secrets are required by the current source. Keep any future MongoDB, Cloudinary, authentication, or socket credentials server-side and add environment variables only when implemented backend code consumes them.

## Local checks

```sh
npm ci --include=dev
npm run typecheck
npm run lint
npm run build
```
