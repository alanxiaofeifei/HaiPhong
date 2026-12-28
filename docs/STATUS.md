# 当前状态

更新时间：2026-12-28

## 当前目标

阶段 0、地图修复、四语独立网址、风格与动效、便签与路线、离线查看已上线。阶段 4 和 5 等待正式环境准备。当前处理 [默认出发地提示](https://github.com/alanxiaofeifei/HaiPhong/issues/13)。

## 店铺详情的实拍要点和评价入口（[PR 28](https://github.com/alanxiaofeifei/HaiPhong/pull/28)）

- 已提交 `96f25c1`、`b7104f0`、`0264ee2`。7 处提供 14 条四语实拍要点，44 处可在 Google 地图查看原评价，其中 38 处仅有链接。组合条目标出链接对应的店家。未找到可转载并翻译的第三方评价，逐店缺口见 PR。
- 本地 148 项通过，首屏 JS 最大 23.7 KB、CSS 最大 9.9 KB。关闭原图后立即收起摘要的键盘用例重复 6 次通过。未测实体手机、Safari、外部评价页面或地图 App。
- 已于 2026-12-28 合并到 `main`（`9c35b91`）。GitHub 检查和 Cloudflare 正式部署均通过。
- 正式站已验证。四语详情能展开、打开原图并返回，断网能看要点。预览和正式站在 390 和 1280 像素下均可更新后离线打开。一次本地离线更新超时未复现，记录见 [#29](https://github.com/alanxiaofeifei/HaiPhong/issues/29)。

## 店铺详情多图（[PR 27](https://github.com/alanxiaofeifei/HaiPhong/pull/27)）

- 已提交 `1f7717f`、`dccba84`、`76b74f8`、`0f5f2de`。详情可用按钮、方向键或横滑换图，菜单、价目表可以单独打开。保留 23 张已登记原图，法棍摊和 Gym Anh Tú CS2 有两张可切换的图，另 43 处维持单图。五处缺的实拍和授权见 [图片来源](IMAGE_SOURCES.md)。
- 本地 138 项通过，首屏 JS 最大 23.7 KB、CSS 最大 9.8 KB。手机横滑后立即轻点的测试在修复前两次重现，修复后手机和电脑各重复四次通过。未测实体手机或 Safari。
- 已于 2026-12-28 合并到 `main`（`77fc90e`）。GitHub 检查和 Cloudflare 正式部署均通过。
- 正式站已验证。四语列表与独立详情均可打开大图并返回，菜单、价目表、署名、触控和键盘正常。此次主脚本和样式都更换了文件名，手机与电脑首次访问返回 200，无额外探测。[#21](https://github.com/alanxiaofeifei/HaiPhong/issues/21) 两次发布复查完成。

## 发布期间的页面恢复（[PR 26](https://github.com/alanxiaofeifei/HaiPhong/pull/26)）

- 已提交 `2b3a109`、`5df169c`。发布交替时主样式或脚本加载失败才检查同版资源，保留四语手动刷新入口。正在编辑或离线使用时不自动刷新。
- 本地 124 项通过，预览的 390、768、1280 像素回归通过。首屏 JS 最大 23.1 KB、CSS 最大 9.7 KB。未测实体手机或 Safari。
- 已于 2026-12-28 合并到 `main`（`1413643`）。GitHub PR 检查和 Cloudflare 正式部署均通过。
- 正式站已验证。部署后 390 和 1280 像素首次打开，首页、样式、脚本均返回 200，无额外探测。浏览器内模拟四语故障后在原网址恢复，保留筛选。离线版更新及断网访问通过。第二次发布检查记录在 [#21](https://github.com/alanxiaofeifei/HaiPhong/issues/21)。

## 离线更新测试（[PR 25](https://github.com/alanxiaofeifei/HaiPhong/pull/25)）

- 已提交 `1918586`、`a8b5ab1`。更新时保留上一份的容量，测试需要等进度条消失后再核对新容量。增加下载暂停期间的状态和旧副本检查。网站源文件没有变更。
- 本地 112 项通过，手机与电脑用例各重复两次均通过。两次构建的 305 个静态文件完全相同。
- 已于 2026-12-28 合并到 `main`（`cb13dce`）。GitHub PR 检查和 Cloudflare 正式部署均通过。
- 正式站已验证。390 和 1280 像素宽度下首页、脚本和样式均正常，便签与选店可用。暂停更新时保留旧副本、两个按钮禁用，继续后能离线打开新版。未测实体手机。

## 离线查看（[PR 23](https://github.com/alanxiaofeifei/HaiPhong/pull/23)）

- 已提交 `0ad3cdc`、`0bcf395`、`ac1c49c`。菜单中可按语言保存、更新和移除离线版。每份含首页、45 个地点、银行、周末路线、小图和必要的站内资源，压缩后约 647–717 KB。更新失败保留原版。移除后收藏及便签仍在。
- 只缓存构建生成的公开资源，排除地图图块、外部脚本、原图、接口和私人输入。预览站与正式站各自保存。联网后优先加载在线版。
- 本地 112 项通过，首屏 JS 最大 21.9 KB，CSS 最大 9.7 KB（gzip）。在预览上用四份全新 Chromium 配置分别保存并断网重启。Firefox 本地停服并重启后可查看未访问的店铺并加入计划。未测实体手机、Safari 和微信客户端。
- 已于 2026-12-28 合并到 `main`（`d490e1a`）。GitHub 检查和 Cloudflare 正式部署均通过。
- 正式站已验证。四种语言分别测试保存、断网重启后打开此前未访问的店铺、筛选、便签、返回已保存语言、重连更新和移除。初次发布的短暂异常见 [#21](https://github.com/alanxiaofeifei/HaiPhong/issues/21)。

## 阶段 3　便签与路线（[PR 19](https://github.com/alanxiaofeifei/HaiPhong/pull/19)）

- 已提交 `f418601`、`c949f7f`、`3427d24`、`4ccbe3a`。四张便签、清单、备注和多站路线只存本机。按需打开 Preact 面板，可备份恢复、调整顺序、分段导航并导出四语 PNG。
- 本地 96 项测试通过。首屏 JS 最大 21.0 KB、CSS 最大 9.5 KB（gzip）。Chromium 退出重启后数据保留，Firefox 新配置可恢复备份。预览和正式站输入时没有发送请求，刷新后的请求也不带便签内容。
- 已于 2026-12-28 合并到 `main`（`09e118f`）。GitHub 检查和 Cloudflare 正式部署均通过。
- 正式站已验证。刚发布时两次首页样式异常，重新打开后正常，跟踪见 [#21](https://github.com/alanxiaofeifei/HaiPhong/issues/21)。390、768 和 1280 像素下目录、店铺页、收藏、返回正常。手机和电脑路线排序、四语图片下载正常。系统分享和微信长按用浏览器模拟，未测实体手机、Safari、微信客户端或 Google 地图 App。

## 阶段 2　风格与动效（[PR 18](https://github.com/alanxiaofeifei/HaiPhong/pull/18)）

- 已提交 `d249430`、`f30b946`、`ccf0ab8`、`02f963b` 和 `7a17c14`。增加墨绿主题、分语言的 Noto Serif SC 标题字体、笔触和滚动显现。在页尾按需绘制山水与停泊的小船。
- 本地 78 项测试通过，手机与电脑深浅色截图见 PR。全站 188 页首屏 JS 最大 20.8 KB，CSS 最大 9.4 KB（gzip），字体最大 71.8 KB。开启减少动态效果时静止。维护者同意保留 Cloudflare 自动加入的访问统计脚本。
- 已于 2026-12-28 合并到 `main`（`9ce2336`）。GitHub 检查和 Cloudflare 正式部署均通过。
- 正式站已验证。390、768 和 1280 像素下，四语页面、筛选、返回、收藏、独立店铺页、图片和 404 正常。手机和电脑深浅色下，页尾绘制前后文档高度及页脚位置相同。未代测实体手机。

## 阶段 1　四语页面（[PR 17](https://github.com/alanxiaofeifei/HaiPhong/pull/17)）

- 已提交 `7e486d8`、`e565f9b`、`2edcde3`、`d1a5df1`。生成 4 个语言首页、180 个店铺页和 4 个本地化 404 页。店铺与银行数据文件路径未变。
- 目录链接保留出发地、半径、分类、搜索词和仅看收藏的开关。收藏记录仍保存在本机。分享网址、标题、图片、语言链接、旧偏好和键盘返回都有自动测试。
- 23 张原图在构建时生成 70 张小图。按 188 个页面逐页检查，计入内联数据、静态依赖和英文搜索索引后，首屏 JS 最大 20.6 KB，CSS 最大 9.0 KB，均为 gzip 后的大小。上限为 30 KB 和 10 KB。
- 本地 Chromium 已检查 390、768 和 1280 像素宽度，188 页在这三个宽度完成排版后均无横向溢出。手机路线配图遮挡另外跟进，见 #14。
- 最后提交 `f7e9580`，本地 62 项测试和 GitHub 检查通过。已查看预览的手机、平板和电脑布局。附加的批量请求遇到 403 后停止，逐页检查在本地完成。
- 已于 2026-12-28 合并到 `main`（`2c6d692`）。GitHub 检查和 Cloudflare 正式部署均通过。
- 正式站已验证。390、768 和 1280 像素下，四语切换、分享筛选、刷新、独立店铺页、收藏、菜单大图、键盘焦点和本地化 404 正常。脚本与预览一致，正式站允许索引。未代测真机。

## Google 地图导航（[PR 12](https://github.com/alanxiaofeifei/HaiPhong/pull/12)）

- 已提交 `bf43ff9`。45 家店和 3 个出发地的导航使用名称、地址和地点编号。修正两处图钉，新增外卖地点切换和店铺导航测试。本地 30 项通过，首屏 JS 压缩后 73.9 KB。
- 已于 2026-12-28 合并到 `main`（`4f5393f`）。GitHub 检查通过，Cloudflare Workers Builds 已部署。
- 线上已验证。390 和 1280 像素宽度下，四家指定店铺、外卖地址切换和出发地气泡链接正确。正式站脚本与预览相同，图片、脚本和首页的安全响应头正常。
- Google 地图网页返回 HTTP 429，未能独立验证地点页名称。未代测手机 App。旧出发地提示另见 [Issue 13](https://github.com/alanxiaofeifei/HaiPhong/issues/13)。

## 阶段 0：已完成（[PR 6](https://github.com/alanxiaofeifei/HaiPhong/pull/6)，2026-12-27 合并）

- 去掉 Google 字体，改用系统字体。首屏代码不再请求任何外部网站。线上还会加载 `static.cloudflareinsights.com`，那是 Cloudflare 自动加入的访问统计，不在仓库里。
- 首屏以外的图片延迟加载；地图快滚到时才下载地图库。
- 修复三个问题：切换语言后页头不再跟随滚动；点筛选或换出发地后，地图总是慢一步；浅色模式下星级看不清。
- 部署改用官方命令 `cf`。原来的配置用 `cf` 部署会失败，已按官方格式重写，部署演练通过。
- 新增数据检查、体积上限、浏览器测试（当时 28 项）和 GitHub Actions。
- 图片：裁掉三张实拍里的杂物；健身房和法棍摊的价目表、菜单移到详情；换掉四处配错的图（两家健身房、台球厅、北岸新区）；插画统一标“示意图”。

## 阶段 0 前后对比

| 项目 | 之前 | 现在 |
| --- | ---: | ---: |
| 首屏 JS（gzip） | 114 KB | 73 KB |
| 首屏 CSS（gzip） | 14 KB | 8 KB |
| Google 字体样式表 | 394 KB | 0 |
| 手机首次打开下载的图片 | 18 张，2.4 MB | 6 张，0.7 MB |

阶段 0 在本地构建后用 390 × 844 屏幕测量，打开后等 2 秒。当时首屏 JS 包含四种语言的全部内容。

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
- 手机和平板上周末路线的图片遮挡内容，已复现。按约定排在本轮开发的最后，见 [Issue 14](https://github.com/alanxiaofeifei/HaiPhong/issues/14)。
- Safari 尚未测试。Firefox 已验证便签恢复和离线重启，尚未做全站回归。
- 320 像素宽时英语和越南语页头溢出，见 [Issue 20](https://github.com/alanxiaofeifei/HaiPhong/issues/20)。默认出发地的旧地标提醒待实地核对，见 [Issue 13](https://github.com/alanxiaofeifei/HaiPhong/issues/13)。
- 多图和四语短评分开排期，分别见 [Issue 15](https://github.com/alanxiaofeifei/HaiPhong/issues/15) 和 [Issue 16](https://github.com/alanxiaofeifei/HaiPhong/issues/16)。

## 等 Alan 处理

网站保持公开。图片优先选用允许转载的商家官网图和实拍，缺图清单见 `docs/IMAGE_SOURCES.md`。周五定时更新尚未创建，首次运行需在旁确认 GitHub 写入结果。

## 下一步

维护者准备好 D1、Turnstile 和 Access 后接入留言板。AI 需维护者在正式 Worker 添加专用密钥、小额预存并关闭自动充值。未准备好时先做其他已确认任务。用来启动和恢复开发的提示词在 `docs/AUTOMATIONS.md`。
