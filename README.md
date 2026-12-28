# 海防水原生活指南 · Thủy Nguyên Shared Living Guide

A photo-first, 4-language (`zh-CN` / `zh-TW` / `vi` / `en`) local living, dining, fitness, and banking/ATM guide built for colleagues at **Tuân Tươi Residence (`俊鲜宿舍`)**, **Hào Phúc Hotel (`豪福酒店`)**, and **Yageo · Chilisin · Pulse (`奇力新公司`)** in **Thủy Nguyên, Hải Phòng, Vietnam**.

- **Live Site**: https://haiphong.alanzhu.dev
- **Repository**: https://github.com/alanxiaofeifei/HaiPhong
- **Contributing (people and AI agents)**: start with [AGENTS.md](./AGENTS.md), then [docs/STATUS.md](./docs/STATUS.md)
- **Architecture and plan**: [docs/PROJECT.md](./docs/PROJECT.md), [docs/PLAN.md](./docs/PLAN.md)

## Highlights (v2)

- **Shared & Privacy-Sanitized**: Free of personal room numbers, individual names, or executive labels. Includes a **client-side Delivery Address Builder** for GrabFood / ShopeeFood (runs locally in your browser, never stored or uploaded).
- **Four languages** have their own pages at [简体](https://haiphong.alanzhu.dev/), [繁體](https://haiphong.alanzhu.dev/zh-tw/), [Tiếng Việt](https://haiphong.alanzhu.dev/vi/), and [English](https://haiphong.alanzhu.dev/en/). Each place has a shareable URL such as [this English listing](https://haiphong.alanzhu.dev/en/p/jollibee-bach-dang/). Filters travel with the link. Favorites stay on the device.
- **Photo-First Experience & Real Field Gallery**: 9 colleague-shot field photos (including **Gym Anh Tú CS2** pricing board with payment QR blurred, **Jollibee 151 Bạch Đằng**, **The Pizza Company**, **Lan Chi Mart**, **KFC**, **Bánh Mì Sài Gòn**, **Đền Phò Mã**, bilingual rice-roll/soup menu, and **Yageo · Pulse · Chilisin** campus) + 6 editorial category visuals across all **45 verified places**.
- **Modern Motion & Interactions**: Scroll progress indicator, scroll-driven section reveals, `document.startViewTransition()` filter/anchor transitions, swipeable scroll-snap photo carousel, full-resolution photo lightbox, slot-machine Weekend Food Picker, and `localStorage` Favorites (`♥ 我的收藏`).
- **3 Dynamic Anchors & OpenStreetMap**: Switch between **Tuân Tươi (`A1`)**, **Hào Phúc Hotel (`A2`)**, and **Yageo · Chilisin · Pulse (`A3`)** to recalculate distances and redraw the `2.0 km` (~30-min walk) ring on **Leaflet + OpenStreetMap**.
- **2026 Audited Banking & UnionPay ATM Fee Matrix**: Compares **UnionPay debit (62-prefix)** vs **Foreign Visa/Mastercard** fees, with alerts for **ACB (4.4% / min 100k₫)**, **TPBank (~3.3% silent charge)**, and **Agribank 56 Phố Mới (temp. closed)**.

## Local Development

```bash
npm ci             # Node 22.19 or newer
npm run dev        # Dev server
npm run check      # Data check, build, size limits and browser tests
npm run preview    # Preview the built site locally
npm run deploy     # Run all checks, then deploy to Cloudflare (sign in first: npx cf auth login)
```

## Architecture & Deployment

- **Vite** + **Vanilla ES Modules** + **Vanilla CSS** (`light-dark()`, CSS `subgrid`, container queries, native `<dialog closedby="any">`, `popover` drawer, View Transitions, Scroll-Driven Animations) + **Leaflet**.
- Vite renders `src/render/` at build time and bundles `src/client/` for the browser. Sharp creates responsive WebP variants from registered images.
- `scripts/fonts.mjs` subsets Noto Serif SC 600 for each language, checks the WOFF2 files for missing characters and publishes the [OFL license](https://haiphong.alanzhu.dev/fonts/OFL.txt). Each subset must stay within 80 KB.
- The headings and footer use local copies of the [brush](https://alanzhu.dev/ink/brush.svg), [painter](https://alanzhu.dev/ink/painter.js) and [scene](https://alanzhu.dev/ink/scene.js) from alanzhu.dev, with colors and motion adapted from [home.js](https://alanzhu.dev/ink/home.js) and [home.css](https://alanzhu.dev/ink/home.css). The scene loads near the footer and responds to changes in theme and reduced motion.
- Deployed to **Cloudflare Workers Static Assets** with the `cf` CLI, via `cloudflare.config.ts` and `public/_headers` (security headers and long-term caching for hashed files).
- Custom domain: `haiphong.alanzhu.dev`.

> Note: Opening hours, ratings, and bank ATM tariffs reflect December 2026 verification and may change—always confirm the live ATM screen prompt and local store status before visiting.
