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
