# HYSON

HYSON’s corporate website explores bulk LPG supply in Nigeria and the proposed connections between Energy Trading, Power, Verify, Chain and IQ. Visitors can rotate the five 3D models, inspect individual components and explore how the businesses would work together.

## Explore the site

| Route | What you can do |
| --- | --- |
| `/future#ecosystem` | Follow a proposed delivery and the related flow of information and payments. |
| `/future#pillars` | Open any of the five pillar pages and explore its interactive model. |
| `/journey` | Trace the LPG supply chain. |
| `/calculator` | Compare LPG costs at the same delivery point. |
| `/markets` | Explore Nigerian markets and transport routes. |

This repository is a standalone public snapshot. It includes the website source, visual assets, tests and database schema. It contains no owner planning appendix, live enquiries, account credentials or deployment identity. The commercial scenarios and 3D scenes are illustrative.

## Local development

Use Node.js 24 and npm. The project uses React, TypeScript, Vinext, Vite and a Cloudflare Worker with a D1 binding.

```sh
npm run install:ci
npm run dev
```

Open the local URL printed in the terminal. The information pages and 3D models use bundled content. To test the enquiry desk locally, build once and apply the two migrations in order to a fresh local database.

```sh
npm run build
node --import ./scripts/sites-env.mjs ./node_modules/wrangler/bin/wrangler.js d1 execute DB --local --config dist/server/wrangler.json --persist-to .wrangler/state --file drizzle/0000_noisy_thundra.sql
node --import ./scripts/sites-env.mjs ./node_modules/wrangler/bin/wrangler.js d1 execute DB --local --config dist/server/wrangler.json --persist-to .wrangler/state --file drizzle/0001_sturdy_blacklash.sql
npm run start
```

Use test data only. The development server provides a local owner identity on loopback for testing. Keep it local. The production build expects an authenticated hosting environment.

## Checks

```sh
npx tsc --noEmit
node scripts/test-assistant.mjs
node scripts/test-buyers.mjs
node scripts/test-priorities.mjs
node scripts/test-desk.mjs
node scripts/check-ecosystem.mjs
node scripts/check-pillars.mjs
npm run build
```

The desk tests use an in-memory database and simulated mail. They also check that requests for the excluded appendix return no data, even for an authenticated owner.

## Hosting

The repository does not deploy automatically. Replace `hyson.example` in the metadata and sitemap with the intended hostname before hosting. A separate deployment needs its own project, database and trusted identity provider. The owner desk relies on authenticated headers supplied by the host. The host must strip client-supplied identity headers and provide verified values. Configure `HYSON_OWNER_EMAIL` through the hosting environment. Keep mail settings and other secrets outside source control.

## Third-party notices

See the bundled notices for [Manrope](public/manrope-license.txt), [Three.js](public/experience/three-license.txt), [map data](public/experience/map-license.md) and [shadcn styles](vendor/shadcn-tailwind-4.13.0.LICENSE.md).
