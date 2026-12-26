# HELLO 2027

A Next.js 16 App Router celebration site.

## Local development

1. Install dependencies with `npm ci`.
2. Copy `.env.example` to `.env.local`.
3. Set `NEXT_PUBLIC_APP_URL=http://localhost:3000`.
4. Run `npm run dev` and open <http://localhost:3000>.

The current frontend uses `NEXT_PUBLIC_APP_URL` for its sitemap and robots metadata. Other integrations listed in earlier environment examples are not implemented in this repository.

## Netlify frontend

The project is configured for Netlify in `netlify.toml`:

- Build command: `npm run build`
- Publish directory: `.next`
- Framework: Next.js, detected by Netlify

Netlify's managed Next.js integration uses its OpenNext adapter. Do not add a static-export setting, an SPA catch-all redirect, or pin the legacy Next.js runtime plugin: the adapter handles Next.js routing and server features. The installed Next.js version is 16.5.3; Netlify documents support for current stable Next.js versions, App Router, SSR, Cache Components, Route Handlers, and image optimization.

In the Netlify site settings, configure:

| Variable | Value |
| --- | --- |
| `NEXT_PUBLIC_APP_URL` | The exact production Netlify site URL or custom domain, including `https://` and without a trailing slash. This is used to generate sitemap and robots URLs. |
| `NEXT_PUBLIC_APP_NAME` | `HELLO 2027` (currently optional and not read by the source). |
| `NEXT_PUBLIC_SOCKET_URL` | Only if a Socket.IO client is implemented: the public HTTPS/WSS origin for the Render service. It is not currently read by the frontend. |

Set `NEXT_PUBLIC_APP_URL` independently for Netlify deploy contexts if previews need their own canonical URL. Do not put database passwords, authentication secrets, Cloudinary API secrets, or admin passwords in Netlify variables.

## Render backend

There is no backend server, API route, Socket.IO server, or Render service configuration in this repository. Do not deploy this Next.js frontend as the Render backend. The existing Party Lounge works only between tabs in the same browser using `BroadcastChannel`; it does not connect to Socket.IO.

When a separate backend service is available, set its Render environment variables there (and in that backend's local development environment), not in the frontend:

| Variable | Purpose |
| --- | --- |
| `MONGODB_URI` | MongoDB Atlas connection string. |
| `AUTH_SECRET` | Backend-only signing/encryption secret; generate a strong random value. |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary account name. |
| `CLOUDINARY_API_KEY` | Cloudinary API key. |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret. |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | Optional first-admin bootstrap credentials, only if the backend implements that feature. |
| `CORS_ORIGIN` | Exact allowed frontend origin(s), e.g. the production Netlify domain and any custom domain. The backend must enforce this for HTTP APIs and its Socket.IO handshake. |
| `SOCKET_SERVER_SECRET` | Optional backend-only secret if the Socket.IO implementation requires service authentication. |

Use the actual URLs assigned by Netlify and Render; this repository does not establish either production hostname. Once wired into a frontend client, the Render API base URL and Socket.IO URL must be configured separately as public frontend environment variables (for example `NEXT_PUBLIC_API_URL` and `NEXT_PUBLIC_SOCKET_URL`). No API base URL variable is consumed by the current app.

Keep local backend secrets in the separate backend project's ignored local environment file. Set Render values in the Render dashboard. Never prefix private credentials with `NEXT_PUBLIC_`.

## Build and deployment

Run the local checks:

```sh
npm run typecheck
npm run lint
npm run build
```

To deploy the frontend, connect the repository to Netlify and use the build and publish settings above. Set `NEXT_PUBLIC_APP_URL` in the Netlify dashboard before the production build, then assign/verify the production domain. Deploy the backend separately to Render only when its source code and start command are available; allow the exact Netlify domain in its CORS and Socket.IO origin checks. No deployment, commit, or push is performed by this configuration change.

## Current functionality and verification limits

The source currently contains the frontend routes and browser-side experiences only. In particular:

- No application API or authentication endpoints are present.
- Memory uploads use temporary browser object URLs; they do not upload to Cloudinary.
- MongoDB, Cloudinary, authentication, and Socket.IO are not connected in this repository.
- A production build can validate Next.js compilation and prerendering, but cannot verify those absent backend integrations.

Credential-shaped values that were previously present in `.env.example` have been removed. If any were real or previously used, rotate the MongoDB and Cloudinary credentials and admin password before deployment. This frontend does not consume those credentials; they belong only in the backend's private environment.
