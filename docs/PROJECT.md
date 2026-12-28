# 架构与决定

## 现在的结构

- Vite 生成静态 HTML，交互使用原生 JavaScript 和 CSS。地图用 Leaflet 和 OpenStreetMap。
- `src/data/` 保存内容，`src/data/schema.js` 定义检查规则。`src/render/` 负责构建时渲染，`src/client/` 负责浏览器交互，`src/lib/` 放两边共用的函数。`src/main.js` 只负责启动和绑定事件。
- `scripts/guide-pages.mjs` 根据 `index.html` 生成每种语言的首页、店铺页和 404 页。分享卡片和搜索引擎直接读取静态 HTML。目录里点击店铺时，只请求该店对应语言的页面，用同一份正文打开详情。
- `scripts/images.mjs` 用 sharp 从 `public/images/` 生成不同宽度的 WebP。原图保留在原路径，署名与授权仍以 `src/data/images.js` 为准。
- 部署在 Cloudflare Workers（名称 `haiphong-guide`），配置见 `cloudflare.config.ts`，用官方命令行 `cf`。
- `worker/index.mjs` 保留为现有 Worker 入口，目前只转发静态资源。

[阶段 1](https://github.com/alanxiaofeifei/HaiPhong/issues/1) 已更正语音转写。Astra 指开发时选择的模型，网站沿用 Vite。

## 目标结构

| 部分 | 选择 | 原因 |
| --- | --- | --- |
| 页面 | Vite 构建时预先生成 | 每种语言和每家店独立寻址，只加载当前语言，图片按屏幕宽度选择 |
| 便签、AI 面板 | Preact，点开才加载 | 这两处状态多，用原生 JavaScript 难维护；Preact 体积小 |
| 筛选、地图、轮播 | 原生 JavaScript | 按功能拆分，滚动到地图附近才加载 Leaflet |
| 留言和 AI 的接口 | 分模块接入现有 Worker | 与页面一起构建和部署，共用一个 Worker |
| 数据规则 | Zod，沿用 `src/data/schema.js` | 不用写两遍 |
| 留言和次数统计 | Cloudflare D1 | 和网站在同一平台，免费额度够用 |
| 管理后台登录 | Cloudflare Access | 不用自己写登录 |
| AI | 浏览器 → 本站 Worker → OpenAI | 密钥不进浏览器 |

不选 React 整站或 Svelte：这是内容站，用不上那么多，换框架后维护成本更高。

交互按区块维护。筛选使用 `anchor`、`radius`、`category`、`q` 和 `saved=1`。仅看收藏时按接收者自己的收藏筛选。收藏的店铺列表和外卖输入不进入链接。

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
| 2026-12-27 | 后续开发和维护由 ChatGPT 负责，按 `docs/PLAN.md` 的顺序做 |
| 2026-12-28 | Alan 已授权持续开发助手在验收和预览通过后自行决定是否合并开发 PR。费用、账号设置和其他需确认的事项仍须先征得同意 |

## 费用上限

- Cloudflare 用免费额度。Worker 每次请求的计算时间限 10 毫秒，等待 OpenAI 回复不算在内；定时任务每个账号最多 5 个。
- OpenAI 账户只小额预存，关闭自动充值。钱用完就停，不会超支。
