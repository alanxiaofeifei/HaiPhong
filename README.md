# 海防水原生活指南 · Thủy Nguyên Living Guide

A Michelin Guide–inspired, 4-language (`zh-CN` / `zh-TW` / `vi` / `en`) local living, dining, grocery, and banking/ATM guide built around **Tuân Tươi Dorm (俊鲜宿舍 301)** in **Thủy Nguyên, Hải Phòng, Vietnam**, supplemented with **Hào Phúc Hotel** and **VSIP Hai Phong**.

- **Live Site**: https://haiphong.alanzhu.dev
- **Repository**: https://github.com/alanxiaofeifei/HaiPhong

## Highlights

- **4 Languages, Instant Switch**: Simplified Chinese (`简体`), authentic Taiwanese Traditional Chinese (`繁體`), Vietnamese (`VN`), and English (`EN`).
- **Dynamic Origin & 30-Minute Walking Radius**: Switch between **Dorm (A1)**, **Hào Phúc Hotel (A2)**, and **Company VSIP Road 10 (A3)** to recalculate distances, filter by walking ring (`≤5 min`, `≤30 min`, `Hào Phúc / VSIP`, `Future E-Bike / Grab`), and redraw the `2.0 km` walking circle on the interactive **Leaflet** map.
- **40 Verified Real Venues**: Exact coordinates, ratings, opening hours, phone numbers, Vietnamese addresses ready to copy for GrabFood/drivers, and editorial inspector notes (excluding permanently closed places like Massage An Trang).
- **2026 Audited Banking & UnionPay ATM Fee Matrix**: Side-by-side comparison of **UnionPay debit (62-prefix)** vs **Foreign Visa/Mastercard** fees, including 2025–2026 fee hike alerts (**ACB 4.4% / min 100k₫**, **TPBank silent ~3.3%**, **Agribank 56 Phố Mới temporarily closed**).
- **Everyday Utilities**: One-tap delivery/courier address copy, 3-second Weekend Food Picker, VND quick converter (VND / CNY / TWD / USD), look-alike banknote trap cards, and light/dark editorial themes.

## Local Development

```bash
npm install
npm run dev     # Vite dev server
npm run build   # Outputs production bundle to dist/
npm run preview # Preview built bundle locally
```

## Architecture & Deployment

- Built with **Vite**, **Vanilla ES Modules**, **Vanilla CSS** (design tokens, CSS `subgrid`, container queries, native `<dialog closedby="any">`, `popover` mobile nav, `light-dark()`), and **Leaflet**.
- Configured for **Cloudflare Workers Static Assets** via `cloudflare.config.ts` and `worker/index.mjs` (adds security headers `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`).
- Custom domain: `haiphong.alanzhu.dev` (`alanzhu.dev` zone).
- Visual assets are bespoke WebP illustrations stored in `public/images/`.

> Note: Opening hours, ratings, and bank ATM tariffs reflect December 2026 verification and may change—always confirm the live ATM screen prompt and local store status before visiting.
