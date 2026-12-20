# Sadharan Janatha Parivar Party Kerala

A bilingual React and Vite guide to selected central government schemes for Kerala residents. Language choice and bookmarks stay in the visitor's browser.

## Run locally

Use Node.js 22.12+ or Node.js 24 with npm.

```sh
npm ci
npm run dev
```

## Build and preview

```sh
npm run build
npm run preview
```

Local development and preview use temporary in-memory SQLite and file storage that reset on restart. Use test data only. For production deploy dist/server/index.js as a Worker with D1 binding DB and private R2 binding BUCKET. Apply drizzle/0000_employment.sql before accepting registrations. Static hosting alone cannot handle submissions. Email and phone verification are not connected. Staff must update registrations.stage from 0 through 3 after each actual milestone.

## Content

Edit src/data.js to update guides. Each entry contains category digits, title, summary, official host and path, eligibility, and application steps. Separate English and Malayalam text with a vertical bar. Append new entries to preserve existing bookmark indices. Verify links and eligibility with the responsible agencies before publication.

Hero photograph from [Pexels](https://www.pexels.com/photo/1205651/).
- [Pexels 264636](https://www.pexels.com/photo/264636/)
- [Pexels 3184165](https://www.pexels.com/photo/3184165/)
- [Pexels 1595104](https://www.pexels.com/photo/1595104/)
- [Pexels 106399](https://www.pexels.com/photo/106399/)
- [Pexels 4386466](https://www.pexels.com/photo/4386466/)
- [Pexels 8106674](https://www.pexels.com/photo/8106674/)
- [Pexels 266896](https://www.pexels.com/photo/266896/)
- [Pexels 3768131](https://www.pexels.com/photo/3768131/)
- [Pexels 585419](https://www.pexels.com/photo/585419/)
- [Pexels classroom photograph](https://www.pexels.com/photo/5905445/)

## Vercel

Vercel runs npm run build:vercel and publishes dist. The API function needs SJPP_API_ORIGIN set to the HTTPS origin of a reachable deployment of the Worker. A sign-in protected preview URL cannot serve as that origin. Redeploy after changing settings. No applicant data is sent to an unconfigured backend.

## Admin

The Worker requires a secret ADMIN_ACCOUNT containing one JSON object with user, email and verifier fields. Keep it outside the repository. Apply both SQL migrations in order on a new database. Sign in with the configured username or email and password. The admin view shows aggregate counts only.
- [Pexels 7973205](https://www.pexels.com/photo/7973205/)
- [Pexels 4489702](https://www.pexels.com/photo/4489702/)
- [Pexels 3184360](https://www.pexels.com/photo/3184360/)
- [Pexels 1181690](https://www.pexels.com/photo/1181690/)
- [Pexels 267885](https://www.pexels.com/photo/267885/)
- [Pexels community meal photograph](https://www.pexels.com/photo/6995247/)
