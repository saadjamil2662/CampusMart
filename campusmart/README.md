# CampusMart

CSC337 - Next.js 16 App Router, TypeScript, PostgreSQL 18 and Drizzle with Postgres.js.

[Open CampusMart](https://campusmart-bai6-046.vercel.app)

The full Next.js app runs on Vercel with Neon PostgreSQL on the free plan. Visitors can register as buyers. The marketplace uses synthetic course data. Use a test email and a unique password. No online payments are taken.

Live Chrome checks covered registration, sign-in for all three roles, a 404 for an unrelated order, photo upload, catalogue search, reservation, cancellation and removal of the test listing. The walkthrough shows the live Three.js storefront and switches to an isolated local build for account activity. The performance measurements use the local build.

## Interactive storefront

Orbit is a custom Three.js character. Drag the scene or use Spin me and Pause. Reduced motion starts paused. Without WebGL, the page shows a still rendered from the same geometry. The eight seed designs have interactive product views. Uploaded photos take priority. Use the arrow controls or drag the model after opening View in 3D.

The renderer is in src/art/robot.mjs and the product models are in scripts/items.mjs. With local Chrome installed, regenerate the WebP artwork with `node scripts/capture.mjs` and `node scripts/capture.mjs --items`. See [the report](../CampusMart-Report.pdf) and [the narrated walkthrough](../CampusMart-Walkthrough.mp4) for the redesigned storefront.

## Team

- Saad Jamil - FA23-BAI-046

- Fahad Irshad - FA23-BAI-014

- Areeb Ishaq - FA23-BAI-063

## Run locally

Use Node 24.12+ or 25 and PostgreSQL. From campusmart run `npm ci`. Copy .env.example to .env.local. Set DATABASE_URL to an **empty, disposable local** PostgreSQL database. Set SITE_URL to http://localhost:3000 and create two independent random values for REVALIDATE_SECRET and DEMO_PASSWORD. Use at least 12 characters for the demo password.

1. Run `node --env-file=.env.local seed.mjs` **once**. It applies migrations/001.sql, seeds 551 users, 50 vendors, 2000 products and 5000 orders, captures before.txt, then applies migrations/002.sql and captures after.txt. Existing tables cause rollback. Skip seeding if you already populated this database.

2. Run `npm run dev` or `npm run build -- --webpack` followed by `npm start`. Use http://localhost:3000. Keep Postgres running through build and runtime. The current product illustrations are WebP renders. The earlier PNGs are retained for compatibility.

3. Use buyer1@campus.test, vendor1@campus.test or admin@campus.test with DEMO_PASSWORD from your private .env.local. Sign out in the corresponding dashboard before switching roles. Registration offers buyer and vendor accounts. Vendors submit a shop name and description, then wait for approval under Admin > Vendors. Only provisioned admins can approve shops. Public registration cannot create admins.

4. On this PC the isolated cluster lives in the parent .pgdata folder. After a reboot, run `pg_ctl -D .pgdata -l database.log -o "-p 55439 -h 127.0.0.1" start` from the parent folder. Stop with `pg_ctl -D .pgdata stop` after stopping Next.

## Checks

- `npm run lint`, `npx tsc --noEmit`, `npx vitest run check.test.ts`.

- `node --env-file=.env.local race.mjs` runs two competing PostgreSQL transactions against a temporary listing and cleans up. Use the seeded development DB only.

- `node --env-file=.env.local measure.mjs` counts calls for twelve products.

- `npx playwright test` uses installed Google Chrome and a running local app. It creates a test buyer and order. Replenish stock on the latest product after repeated runs.

- For fresh browser captures run `npx playwright install ffmpeg`, then `node demo.mjs orbit` for the public section. For the role demo, use a fresh disposable local PostgreSQL database named orbit_film, seed it and serve that build at http://127.0.0.1:3047 with the same SITE_URL. Run `node --env-file=.env.local demo.mjs market`. It creates and completes an order, saves headphones and changes listing 1 to $18.75 before restoring $18.00. The two commands produce raw video, screenshots and narration cues under the ignored recording folder. The published MP4 also includes editing, captions and synthetic narration.

- PowerShell `$env:ANALYZE='1'` then `npm run build -- --webpack` produces .next/analyze/client.html. Run `node bundle.mjs` for raw route chunk sizes. Use `npx lighthouse http://localhost:3000 --chrome-flags="--headless"` and repeat for /products and /products/1. The report compares two local runs.

- GET /api/health, /api/products?q=book&category=books and /api/products/1/stock. POST /api/revalidate uses x-secret and JSON {"tag":"products"}. No credentials belong in client code.

## Alternative self-hosting setup

[Public GitHub repository](https://github.com/saadjamil2662/CampusMart). Use a single persistent Node host behind HTTPS with a writable uploads directory, private PostgreSQL pool and persistent Next cache. Apply all three SQL migrations in order to an empty production database without demo accounts. Provision real users, vendor profiles, categories and listings separately. Set DATABASE_URL, SITE_URL (HTTPS origin) and REVALIDATE_SECRET. Do not set DEMO_PASSWORD or run the seed in production. Configure the host to build with database access and start with npm start. Check /api/health, publish a change, verify the public price and repeat after 60 seconds. Use shared object storage and cache coordination before scaling horizontally.

The source, report and demo were substantially generated by OpenAI Codex. Review the implementation and record actual individual contributions before submission. No course submission or external deployment has been made.

### Vercel course demo

Use the campusmart project root with Node 24 and npm run build -- --webpack. Set DATABASE_URL, REVALIDATE_SECRET and the HTTPS SITE_URL for production. Use a dedicated empty database for the demo. The one-time command `node seed.mjs --hosted-demo` needs DATABASE_URL with sslmode=require and distinct random ADMIN_PASSWORD, VENDOR1_PASSWORD and BUYER1_PASSWORD values of at least 20 characters. Keep these passwords outside the repository and the running app. The remaining fixture logins are disabled. Vercel stores resized photos in PostgreSQL via migration 003. Local runs still use the uploads folder. The Vercel request body limit applies to the whole form.

