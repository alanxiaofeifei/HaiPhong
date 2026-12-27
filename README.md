# 海防水原生活指南 · Thủy Nguyên Shared Living Guide

A photo-first, 4-language (`zh-CN` / `zh-TW` / `vi` / `en`) local living, dining, fitness, and banking/ATM guide built for colleagues at **Tuân Tươi Residence (`俊鲜宿舍`)**, **Hào Phúc Hotel (`豪福酒店`)**, and **Yageo · Chilisin · Pulse (`奇力新公司`)** in **Thủy Nguyên, Hải Phòng, Vietnam**.

- **Live Site**: https://haiphong.alanzhu.dev
- **Repository**: https://github.com/alanxiaofeifei/HaiPhong
- **Architecture Handoff**: See [HANDOFF.md](./HANDOFF.md) (prepared for Claude Opus 5.6 review)

## Highlights (v2)

- **Shared & Privacy-Sanitized**: Free of personal room numbers, individual names, or executive labels. Includes a **client-side Delivery Address Builder** for GrabFood / ShopeeFood (runs locally in your browser, never stored or uploaded).
- **4 Languages, Instant Switch**: Simplified Chinese (`简体`), authentic Taiwanese Traditional Chinese (`繁體`), Vietnamese (`VN`), and English (`EN`).
- **Photo-First Experience & Real Field Gallery**: 9 colleague-shot field photos (including **Gym Anh Tú CS2** pricing board with payment QR blurred, **Jollibee 151 Bạch Đằng**, **The Pizza Company**, **Lan Chi Mart**, **KFC**, **Bánh Mì Sài Gòn**, **Đền Phò Mã**, bilingual rice-roll/soup menu, and **Yageo · Pulse · Chilisin** campus) + 6 editorial category visuals across all **45 verified places**.
- **Modern Motion & Interactions**: Scroll progress indicator, scroll-driven section reveals, `document.startViewTransition()` filter/anchor transitions, swipeable scroll-snap photo carousel, full-resolution photo lightbox, slot-machine Weekend Food Picker, and `localStorage` Favorites (`♥ 我的收藏`).
- **3 Dynamic Anchors & OpenStreetMap**: Switch between **Tuân Tươi (`A1`)**, **Hào Phúc Hotel (`A2`)**, and **Yageo · Chilisin · Pulse (`A3`)** to recalculate distances and redraw the `2.0 km` (~30-min walk) ring on **Leaflet + OpenStreetMap**.
- **2026 Audited Banking & UnionPay ATM Fee Matrix**: Compares **UnionPay debit (62-prefix)** vs **Foreign Visa/Mastercard** fees, with alerts for **ACB (4.4% / min 100k₫)**, **TPBank (~3.3% silent charge)**, and **Agribank 56 Phố Mới (temp. closed)**.

## Local Development

```bash
npm install
npm run dev     # Vite dev server
npm run build   # Outputs production bundle to dist/
npm run preview # Preview built bundle locally
```

## Architecture & Deployment

- **Vite** + **Vanilla ES Modules** + **Vanilla CSS** (`light-dark()`, CSS `subgrid`, container queries, native `<dialog closedby="any">`, `popover` drawer, View Transitions, Scroll-Driven Animations) + **Leaflet**.
- Deployed to **Cloudflare Workers Static Assets** via `cloudflare.config.ts` and `public/_headers` (edge security headers).
- Custom domain: `haiphong.alanzhu.dev`.

> Note: Opening hours, ratings, and bank ATM tariffs reflect December 2026 verification and may change—always confirm the live ATM screen prompt and local store status before visiting.
