# Engineering Handoff — Thủy Nguyên, Hải Phòng Living Guide (v2)

> **Superseded (2026-12-27).** This is the v2 snapshot. Current rules and plans: [AGENTS.md](./AGENTS.md), [docs/STATUS.md](./docs/STATUS.md), [docs/PROJECT.md](./docs/PROJECT.md), [docs/PLAN.md](./docs/PLAN.md). The questions in section 7 are answered in PROJECT and PLAN.
>
> **Corrections to this document, checked on 2026-12-27:**
>
> - `src/main.js` was 1,767 lines, not ~1,050.
> - The `public/_headers` rules were **not** active in production: `/` and the images had no security headers, because the site was uploaded through direct API calls. Deploying with `cf` applies them.
> - The original `cloudflare.config.ts` could not be deployed with `cf` (no Build Output). It has been rewritten in the official format.
> - The metrics left out Google Fonts. Its stylesheet alone was 394 KB over the wire, more than three times the JavaScript.
> - Three bugs were missing: the header stopped reacting to scroll after a language switch; the map was always one filter change behind; tier stars were unreadable in light mode.

> **Purpose**: Comprehensive architecture, data schema, bundle metrics, and modernization handoff prepared for **Anthropic Claude Opus 5.6** to review the development framework and recommend optimizations.

## 1. Product Overview & Audience

- **Live URL**: https://haiphong.alanzhu.dev
- **Repository**: https://github.com/alanxiaofeifei/HaiPhong (`main`)
- **Audience**: Shared, privacy-sanitized living guide for colleagues staying at **Tuân Tươi Residence (`俊鲜宿舍`)**, **Hào Phúc Hotel (`豪福酒店`)**, and working at **Yageo · Chilisin · Pulse (`奇力新公司`)** inside VSIP Hải Phòng Industrial Park.
- **Languages**: 4 real-time languages (`zh-CN`, `zh-TW` with authentic Taiwanese phrasing, `vi`, `en`), switchable in the header and persisted to `localStorage`.
- **Privacy posture**:
  - Personal room numbers, individual names, and executive labels have been removed across UI copy, metadata, and data files.
  - The GrabFood/ShopeeFood delivery address helper computes strings strictly **client-side** in memory without persisting or transmitting user inputs.
  - Uploaded field photos were sanitized (Techcombank payment QR blurred on Gym Anh Tú CS2 price board, invoice/receipt cropped off Jollibee meal photo, bystanders cropped/blurred on the Yageo · Chilisin · Pulse campus exterior).

## 2. Tech Stack & Hosting

- **Build tool**: Vite `^6.3.5` (ES2022 target, `base: '/'`)
- **Runtime framework**: **Zero-framework Vanilla ES Modules + Vanilla CSS** (no React/Vue/Svelte, no TailwindCSS)
- **Mapping**: `leaflet ^1.9.4` with OpenStreetMap street tiles (`tile.openstreetmap.org/{z}/{x}/{y}.png`) and custom `L.divIcon` markers (no default Leaflet PNG marker assets)
- **Deployment target**: **Cloudflare Workers Static Assets** (`cloudflare.config.ts`, Worker name `haiphong-guide`, custom domain `haiphong.alanzhu.dev`)
- **Edge headers**: `public/_headers` injects `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, and `X-Frame-Options: SAMEORIGIN` directly at Cloudflare's static asset edge (no `run_worker_first` overhead).
- **Observability**: Enabled in `cloudflare.config.ts` (logs + 10% traces).

## 3. Repository Structure

```text
HaiPhong/
├── cloudflare.config.ts         # Cloudflare Workers Static Assets config (custom domain, observability)
├── worker/index.mjs             # Minimal ASSETS binding passthrough (fallback headers)
├── vite.config.js               # Vite build config (outDir: dist, target: es2022)
├── index.html                   # Semantic shell, SEO/OG meta, FOUC-free color-scheme & lang init
├── public/
│   ├── _headers                 # Edge security headers for static assets
│   ├── favicon.svg              # Crimson HP crest SVG
│   └── images/                  # 18 optimized WebP assets (~2.4 MB total)
│       ├── photo_*.webp         # 9 colleague-shot field photos (privacy-sanitized)
│       ├── cat_*.webp           # 6 editorial category visuals (800×500, 16:10)
│       └── hero/dining/banking  # 3 editorial feature illustrations
└── src/
    ├── main.js                  # State, renderShell, View Transitions, carousel, Leaflet, dialogs
    ├── styles/
    │   ├── tokens.css           # light-dark() semantic palette, :root:lang() font stacks, radii
    │   ├── base.css             # Reset, fluid typography, grid shrink guardrails, VT reduced-motion
    │   └── components.css       # Header/popover, hero mosaic, photo reel, subgrid cards, modals
    └── data/
        ├── anchors.js           # 3 anchors: Tuân Tươi, Hào Phúc Hotel, Yageo · Chilisin · Pulse
        ├── i18n.js              # LANGUAGES + UI dictionary (zh-CN, zh-TW, vi, en)
        ├── places.js            # 45 verified venues w/ coordinates, 4-lang copy, photos, flags
        ├── banks.js             # 9 audited Vietnam banks (UnionPay vs Visa/MC 2025–2026 fees)
        ├── itineraries.js       # 4 curated weekend/colleague itineraries referencing place IDs
        └── gallery.js           # 9 real field photos for the swipeable carousel
```

## 4. Current Data Schemas

- **`ANCHORS[]`**: `{ id, lat, lng, color, shortCode, image?, mapsUrl, plusCode, phone, address, baseDeliveryAddress, label[4], shortLabel[4], roleNote[4], mapNote[4] }`
- **`PLACES[]` (45 entries)**: `{ id, name, category, zone ('walk10'|'walk30'|'haophuc_vsip'|'excursion'), tier (1|2|3), rating (number|null), reviews, lat, lng, verifiedWalkMinFromDorm?, driveMinFromDorm?, address, hours, phone, priceRangeVnd (string|loc), payment[], moods[], image, isRealPhoto?, displayName[4], summary[4], mustTry[4], inspectorNote[4], tags[4][] }`
- **`BANKS[]` (9 entries)**: `{ id, name, branch, walkLabel[4], lang (string|loc), mapsUrl, placeId|null, unionpay: { fee[4], limit, verdictTier, verdict[4] }, visa: { ... } }`
- **`GALLERY_ITEMS[]` (9 entries)**: `{ id, image, placeId|null, anchorId?, badge[4], title[4], caption[4] }`
- **`ITINERARIES[]` (4 entries)**: `{ id, mode[4], duration, title[4], desc[4], stops: [{ placeId, note[4] }] }`

## 5. Exact v2 Build Metrics

| Asset | Raw | Gzip | Notes |
| --- | ---: | ---: | --- |
| `dist/index.html` | `2.45 kB` | `1.22 kB` | Inline FOUC-free theme/lang script |
| `dist/assets/index-CgJhejbL.css` | `53.34 kB` | `14.45 kB` | Includes `leaflet.css` + all tokens/components |
| `dist/assets/index-DOTr4_Ji.js` | `352.51 kB` | `114.39 kB` | Includes Leaflet + all 4 locales + 45 venues |
| `dist/images/*.webp` (18 files) | `~2.4 MB` | — | Eager-loaded WebP assets (`decoding="async"`) |

## 6. Modern Web Platform APIs Used

- **Color Scheme & Theming**: `<meta name="color-scheme" content="light dark">`, CSS `light-dark()`, `:has(> head > meta[name="color-scheme"][content="dark"|"light"])`, 2-state toggle clearing `localStorage` on OS match.
- **Navigation & Overlays**: Native Popover API (`popover` + `popovertarget`) switched cleanly via `ResizeObserver` to inline desktop nav; native `<dialog closedby="any">` for both Venue Details and Full Photo Lightbox (with pointerdown/pointerup fallback for Safari).
- **Layout**: Flex-column `.place-card` layout (`flex: 1 0 auto` body so footers align flush) with `position: absolute; inset: 0` media pinned inside `aspect-ratio: 16/10` frames (replaced CSS `subgrid` after portrait aspect ratios caused row collapse), Container Queries (`container-type: inline-size`), and single-row horizontally scrollable `role="tablist"` with fade mask.
- **Motion & Progressive Enhancement**:
  - Scroll progress bar via `animation-timeline: scroll(root block)` (with passive `scroll` JS fallback).
  - Section entrance reveals via `animation-timeline: view()` + `animation-range: entry` (with `IntersectionObserver` fallback).
  - Group filter/anchor transitions via `document.startViewTransition()` + `view-transition-class: place-card` (`:root { view-transition-name: none; }` so non-transitioned elements remain interactive).
  - Scroll-snap horizontal carousel (`aria-roledescription="carousel"`, `overscroll-behavior-x: contain`, rAF-throttled markers, `scrollend` + debounced fallback).
  - Reduced-motion safety via `@media (prefers-reduced-motion: no-preference)` opt-in rules and targeted view-transition disables (removed legacy global `0.01ms` override).

## 7. Known Gaps & Optimization Questions for Claude Opus 5.6

1. **Architecture / Framework Tradeoff**:
   - Currently `src/main.js` (~1,050 lines) re-renders the whole `#app` DOM on language switch via template strings (`innerHTML`). Should we stay zero-framework and modularize into focused render/state modules, or migrate to **Astro**, **Preact**, **Svelte**, or **Solid** (especially to gain component encapsulation, keyed diffing, and SSR/SSG pre-rendered SEO per locale `/zh-CN/`, `/zh-TW/`, `/vi/`, `/en/`)?
2. **Initial JS Bundle Splitting (`114.41 kB` gzip)**:
   - Right now all 4 language payloads and `leaflet` load eagerly in one chunk. Splitting Leaflet via dynamic `import('leaflet')` on `IntersectionObserver` around `#map-section` and lazy-importing non-active locale dictionaries could cut initial JS dramatically on mobile networks in Vietnam. What chunking strategy do you recommend?
3. **Data Validation & Type Safety**:
   - `places.js`, `banks.js`, `itineraries.js`, `gallery.js`, and `i18n.js` are plain JS modules with no schema check guaranteeing 4-language key parity, valid `placeId` foreign keys, or valid lat/lng bounds. Should we adopt JSDoc/TypeScript + **Zod** build-time validation?
4. **Community Updates & Data Maintenance**:
   - Colleagues requested adding unpinned spots (e.g., the bilingual Cantonese steamed rice roll/soup menu in `photo_cantonese_menu.webp`) and reporting ATM fee changes. What is the cleanest low-cost Cloudflare architecture — GitHub PR/Issue form, Google Sheet sync build step, or **Cloudflare D1 / KV + lightweight submission endpoint** inside `worker/index.mjs`?
5. **Offline / PWA & Spotty Connectivity**:
   - Should we add a Web App Manifest + Service Worker (Workbox / vite-plugin-pwa) caching the app shell, data, and core WebP thumbnails for offline viewing on commutes or inside factory zones?
6. **Image Pipeline & Automated CI/CD**:
   - Currently images live pre-compressed in `public/images/`. Moving to responsive `<picture>` / `srcset` (`400w`, `800w`, AVIF/WebP) and setting up **GitHub Actions** or **Cloudflare Workers Builds** for automatic `npm run build` + deploy on push to `main` (instead of manual Direct Upload API calls).
7. **Accessibility & Edge Cases**:
   - Audit focus restoration after `document.startViewTransition()` on tab/filter switches, keyboard arrow navigation inside `role="tablist"`, `photo_cantonese_menu.webp` coordinate crowdsourcing, and `openPlaceDialog` ↔ `openLightbox` stacked `<dialog>` focus traps.
8. **State & URL Shareability**:
   - Sync active `lang`, `anchor`, `radius`, `category`, and open `place` ID into URL query params (`?lang=zh-TW&place=gym-anh-tu-cs2`) so colleagues can paste direct links to specific restaurants or ATMs into group chats (Zalo/WeChat/LINE).

## 8. Local Run & Deploy Reference

```bash
npm install
npm run dev      # Local Vite dev server
npm run build    # Builds dist/
npm run preview  # Previews dist/
```

Deployment uses `cloudflare.config.ts` (`haiphong-guide` → `haiphong.alanzhu.dev`, zone `alanzhu.dev`). Note that if `cf` CLI is authenticated locally, `npx cf deploy` can deploy directly from `dist/` and `worker/index.mjs`.
