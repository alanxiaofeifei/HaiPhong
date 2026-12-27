# 架构与决定

## 现在的结构

- 纯静态网站：Vite + 原生 JavaScript + 原生 CSS，地图用 Leaflet 和 OpenStreetMap。
- `src/data/` 是全部内容，`src/data/schema.js` 是数据规则，`src/main.js` 负责界面。
- 部署在 Cloudflare Workers（名称 `haiphong-guide`），配置见 `cloudflare.config.ts`，用官方命令行 `cf`。
- `worker/index.mjs` 现在只转发静态文件。迁到 Astro 时删掉，不要把接口加在这里，原因见 [阶段 1](https://github.com/alanxiaofeifei/HaiPhong/issues/1)。

## 目标结构

| 部分 | 选择 | 原因 |
| --- | --- | --- |
| 页面 | Astro，全部预先生成 | 每种语言、每家店都有独立网址；只下载当前语言；自带数据检查和多尺寸图片 |
| 便签、AI 面板 | Preact，点开才加载 | 这两处状态多，用原生 JavaScript 难维护；Preact 体积小 |
| 筛选、地图、轮播 | 保留现有原生 JavaScript | 已经能用，拆成小文件搬过去即可 |
| 留言和 AI 的接口 | Astro 端点，放在 `src/pages/api/` | 和页面一起构建、部署，不用另外维护一个 Worker |
| 数据规则 | Zod，沿用 `src/data/schema.js` | 不用写两遍 |
| 留言和次数统计 | Cloudflare D1 | 和网站在同一平台，免费额度够用 |
| 管理后台登录 | Cloudflare Access | 不用自己写登录 |
| AI | 浏览器 → 本站 Worker → OpenAI | 密钥不进浏览器 |

不选 React 整站或 Svelte：这是内容站，用不上那么多，换框架后维护成本更高。

不继续在 `main.js` 上加功能：它有近 1,800 行，切换语言会重建整个页面。便签和 AI 对话加在上面，迁移时要重写一遍。

## 已经定下的事

| 日期 | 决定 |
| --- | --- |
| 2026-12-27 | alanzhu.dev 首页的入口只写“海防水原生活指南”，不提公司。指南正文里的地点名称和照片可以保留 |
| 2026-12-27 | 留言不公开，只有 Alan 在后台能看到。ChatGPT 每周二读取，去掉个人信息后再建 Issue |
| 2026-12-27 | 便签只存在访客自己的浏览器里，不登录、不上传 |
| 2026-12-27 | AI 只回答本站已有的资料。站内没有的，请访客自己去问 Google、ChatGPT 或 Gemini |
| 2026-12-27 | AI 每个访客每天最多 100 次 |
| 2026-12-27 | 只用授权明确的图片。菜单和价目表放进详情，不当封面 |
| 2026-12-27 | 地图图片不做离线缓存：OpenStreetMap 的使用政策不允许批量下载 |
| 2026-12-27 | 后续开发和维护由 ChatGPT 负责，按 `docs/PLAN.md` 的顺序做。合并由 Alan 决定 |

## 费用上限

- Cloudflare 用免费额度。Worker 每次请求的计算时间限 10 毫秒，等待 OpenAI 回复不算在内；定时任务每个账号最多 5 个。
- OpenAI 账户只小额预存，关闭自动充值。钱用完就停，不会超支。
