# VICE CITY — GTA VI Resource Hub

A responsive, independent GTA VI-inspired resource hub built with Next.js App Router, TypeScript, Tailwind CSS and Lucide icons. Original cinematic artwork, a searchable download library, installation accordions, dark/light themes, a local SHA-256 checker and an installable PWA.

## Run locally

```bash
npm ci
npm run dev
```

Open `http://localhost:3000`. For production:

```bash
npm run build
npm start
```

## Checks

```bash
npm run lint
npm test
```

The smoke test starts a browser against `http://localhost:3000` by default and starts the production server automatically if it is not already running. Run `npm run build` first. Set `BASE_URL` to test another URL and `TEST_PWA=1` to verify service worker activation, offline reload and Chromium installability. It covers search and filters, accordions, theme persistence, mobile navigation, checksums, internal links and PWA assets. On Linux, Chromium is supplied through `@sparticuz/chromium`; on other platforms, set `CHROMIUM_PATH` to a local Chromium installation.

## Deploy to Vercel

Import `DLinacre/GTA` into Vercel, select the Next.js framework preset and deploy the desired branch. `vercel.json` includes the build and install commands without plan-specific region settings. No environment variables or external services are required. Optionally set `NEXT_PUBLIC_SITE_URL` to your production origin for canonical social metadata; Vercel’s production URL is otherwise detected automatically. The site is installable as a PWA in production over HTTPS; service worker registration is deliberately disabled in development to avoid stale hot-reload assets.

GitHub: https://github.com/DLinacre/GTA

## Resource and security policy

- VODKA Launcher is third-party software. The supplied v0.7.0 GitHub release and asset metadata were checked; the executable has not been independently scanned or verified by this hub.
- The displayed VODKA SHA-256 is the GitHub-reported asset digest. It is not a malware scan or a safety guarantee.
- qBittorrent’s official website is the primary source. The supplied SourceForge directory is a secondary mirror.
- No game files are hosted or linked. Game downloads remain disabled until an authorised source is supplied and verified.
- The file checker computes SHA-256 locally in the browser with `hash-wasm`. Files are never uploaded.
- Resource links and verification disclosures are maintained in `lib/resources.ts` and `components/vice-city.tsx`.

## Artwork and ownership

The two WebP images in `public/images` are original AI-generated Vice City-inspired artwork. No official Rockstar artwork or game files are included. This is an independent fan project, not affiliated with Rockstar Games or Take-Two Interactive. GTA and related marks belong to their respective owners.
