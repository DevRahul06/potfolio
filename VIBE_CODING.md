# Vibe Coding Guide

Project-specific instructions for AI coding tools and contributors.

## Project map

- `app/(site)/site-routes/` contains the public portfolio routes, exposed at clean URLs such as `/`, `/about`, `/projects`, `/blogs`, and `/contact`.
- `app/(admin)/admin-routes/` contains the dashboard and login routes.
- `components/site/` and `components/admin/` contain UI shared by those route groups.
- `store/api/portfolioApi.ts` defines the frontend's RTK Query API and base URL.
- `store/slices/` and `store/index.ts` contain Redux state and persistence.
- `proxy.ts` rewrites public paths into the site and admin route groups and maps lowercase public URLs to the existing case-sensitive route folders; it is routing glue, not an authorization boundary.
- `style/` contains local font faces and rich text editor styles. The site uses Poppins and Space Grotesk.
- Route folders currently use mixed capitalization (`Blog`, `Projects`, `Contact`). Match URL casing exactly; production hosts may be case-sensitive.
- The root site page and `Home/page.tsx` currently contain duplicate home-page implementations. Avoid adding new behavior to only one copy; consolidate them as a dedicated routing change.

## Framework and commands

- Read the matching installed Next.js guide under `node_modules/next/dist/docs/` before changing Next.js code. See `AGENTS.md`.
- Use the App Router conventions already present in this repository.
- `next.config.ts` pins the Turbopack root to this project because the repository is nested under another directory that has its own lockfile.
- Run `npm run lint` after code changes. Run `npm run build` when changes affect routing, rendering, CSS processing, or production compilation.
- Do not add dependencies when an existing project dependency or browser API is sufficient.
- Do not add tests or test frameworks without a request; keep verification proportionate to the requested change.

## Implementation conventions

- Keep server components as the default. Add `"use client"` only where state, browser APIs, or event handlers are needed.
- Put portfolio data requests in `portfolioApi.ts` and reuse its generated hooks. Do not create a second API client without a clear reason.
- Read API URLs from `NEXT_PUBLIC_API_BASE` with the repository's existing fallback where appropriate.
- Reuse the existing Tailwind, shadcn, and site utility styles. Keep public-site styles scoped under `.site-layout` when they could affect the admin UI.
- Use only the Poppins and Space Grotesk font families. Preserve the existing font weight and role differences when changing typography.
- Keep changes focused; do not reformat unrelated files or overwrite user changes.

## Security requirements

- Treat every browser-side check as presentation only. The backend must authenticate and authorize every protected operation; middleware rewrites and persisted Redux state do not secure admin APIs.
- Never put secrets, private API keys, or credentials in `NEXT_PUBLIC_*` variables or browser code.
- Authentication tokens should remain in secure, HttpOnly cookies managed by the backend. Do not persist bearer tokens in Redux or local storage.
- Treat API content as untrusted. Sanitize rich HTML with a maintained allowlist sanitizer before rendering it with `dangerouslySetInnerHTML`; escaping or slicing a string is not sanitization.
- Validate and constrain inputs on both client and backend. Backend endpoints must enforce length limits, file type/size rules, authorization, and rate limits where applicable.
- Use safe URL schemes for links derived from API data. Keep `rel="noreferrer"` on links opened with `target="_blank"`.
- Avoid logging credentials, cookies, password reset tokens, or private message contents.
- Review cookie SameSite/Secure settings, CORS allowlists, CSRF protections, rate limits, and server-side HTML sanitization in the backend repository; this frontend repository cannot enforce them.

## Before handing off

- Summarize changed files and user-visible behavior.
- State which checks were run and their results. Call out backend or deployment behavior that could not be verified from this repository.
