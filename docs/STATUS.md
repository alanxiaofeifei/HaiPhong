# 当前状态

更新时间：2026-12-27

## 当前目标

阶段 0 已合并。从 2026-12-27 起，后续开发和维护由 ChatGPT 接手。先做 [Issue 10](https://github.com/alanxiaofeifei/HaiPhong/issues/10)（Google 地图显示店名），再做阶段 1（迁到 Astro）。

## 阶段 0：已完成（[PR 6](https://github.com/alanxiaofeifei/HaiPhong/pull/6)，2026-12-27 合并）

- 去掉 Google 字体，改用系统字体。首屏代码不再请求任何外部网站。线上还会加载 `static.cloudflareinsights.com`，那是 Cloudflare 自动加入的访问统计，不在仓库里。
- 首屏以外的图片延迟加载；地图快滚到时才下载地图库。
- 修复三个问题：切换语言后页头不再跟随滚动；点筛选或换出发地后，地图总是慢一步；浅色模式下星级看不清。
- 部署改用官方命令 `cf`。原来的配置用 `cf` 部署会失败，已按官方格式重写，部署演练通过。
- 新增数据检查、体积上限、浏览器测试（现在 28 项）和 GitHub Actions。
- 图片：裁掉三张实拍里的杂物；健身房和法棍摊的价目表、菜单移到详情；换掉四处配错的图（两家健身房、台球厅、北岸新区）；插画统一标“示意图”。

## 前后对比

| 项目 | 之前 | 现在 |
| --- | ---: | ---: |
| 首屏 JS（gzip） | 114 KB | 73 KB |
| 首屏 CSS（gzip） | 14 KB | 8 KB |
| Google 字体样式表 | 394 KB | 0 |
| 手机首次打开下载的图片 | 18 张，2.4 MB | 6 张，0.7 MB |

本地构建，390 × 844 屏幕，打开后等 2 秒。首屏 JS 还包含四种语言的全部内容，阶段 1 按语言拆开后目标是 30 KB 以内。

## 部署

由 Cloudflare Workers Builds 自动完成。合并到 `main` 后更新正式网站，推送到其他分支会生成预览：

| 设置 | 正式 | 预览 |
| --- | --- | --- |
| 分支 | `main` | 其他分支 |
| Build command | `npm run build` | 留空 |
| Deploy command | `npx cf deploy --prebuilt` | `npx cf previews deploy` |

部署不会等 GitHub Actions，所以检查通过后才能合并。

2026-12-27 首次用 `cf` 部署时，因为旧版是用接口直接上传的，`cf` 拒绝覆盖，所以临时加过一次 `--force`，之后已改回上面的命令。以后再遇到这个提示，先查清是谁改了线上，再决定要不要覆盖。

**线上已验证（2026-12-27，提交 `2e273a3`）：** 首页、图片和脚本都有三个安全响应头；脚本长期缓存；不再加载 Google 字体；四种语言、手机和电脑、深浅色下，卡片、筛选、地图气泡和切换语言正常。

### 回滚

线上出问题时，先请 Alan 在 Cloudflare 控制台回滚：Workers & Pages → `haiphong-guide` → Deployments → 上一个正常版本右侧的 ⋯ → Rollback。再开 PR 修复或还原，否则下一次合并会把问题带回来。

### 预览网址

- 网址是 `<分支名>.haiphong.alanzhu.dev`，分支名里的 `/` 换成 `-`。Cloudflare 会把它贴在 PR 里。
- 由 `cloudflare.config.ts` 的 `domains` 打开，部署到正式网站后生效。线上验证结果写在 [PR 9](https://github.com/alanxiaofeifei/HaiPhong/pull/9) 的说明里。
- 任何人都能打开，但不让搜索引擎收录。规则在 `public/_headers`，有自动测试。
- 预览命令不能加 `--prebuilt`。它只接受预览模式的构建结果，而预览没有单独的构建步骤。
- 每个预览创建时会复制一份预览设置。之后再改设置，已有的预览不会跟着变，要单独改。

## 还没做

- 45 个地点都还没有核实日期和来源。每周五的更新任务逐步补上。
- “Maps 导航”打开 Google 地图后显示经纬度，不显示店名。原因和改法见 [Issue 10](https://github.com/alanxiaofeifei/HaiPhong/issues/10)。
- 没有测试 Safari 和 Firefox。
- 不存在的网址现在返回 200，阶段 1 改成 404。

## 等 Alan 处理

看 `docs/IMAGE_SOURCES.md` 的待定表，决定哪些图补拍或申请授权。

## 下一步

从 [Issue 10](https://github.com/alanxiaofeifei/HaiPhong/issues/10) 开始，之后按 `docs/PLAN.md` 的顺序做。用来启动和恢复开发的提示词在 `docs/AUTOMATIONS.md`。
