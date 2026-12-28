# 阶段计划

按顺序做，每个阶段一个 PR。范围和验收以对应的 Issue 为准，这里只写方向。

| 阶段 | 内容 | 前提 |
| --- | --- | --- |
| 0 | 基础修复、数据检查、自动检查、图片清理 | 已完成，见 `docs/STATUS.md` |
| [先修](https://github.com/alanxiaofeifei/HaiPhong/issues/10) | Google 地图显示店名，不显示经纬度 | 已合并并上线，见 [PR 12](https://github.com/alanxiaofeifei/HaiPhong/pull/12) |
| [1](https://github.com/alanxiaofeifei/HaiPhong/issues/1) | 用 Vite 生成四语首页和独立店铺页 | 地图修复已上线 |
| [2](https://github.com/alanxiaofeifei/HaiPhong/issues/2) | 风格和动效与 alanzhu.dev 统一 | 阶段 1 |
| [3](https://github.com/alanxiaofeifei/HaiPhong/issues/3) | 便签与路线 | 阶段 2 |
| [4](https://github.com/alanxiaofeifei/HaiPhong/issues/4) | 留言板 | 阶段 1，已准备 D1、Turnstile 和 Access 后再接入 |
| [5](https://github.com/alanxiaofeifei/HaiPhong/issues/5) | AI 问答 | 阶段 1；Alan 填好 OpenAI 密钥 |
| 之后 | [离线查看](https://github.com/alanxiaofeifei/HaiPhong/issues/22) | 2026-12-28 范围与验收已确认，在等待阶段 4 和 5 的准备工作时先做 |
| 单独排期 | [店铺多图](https://github.com/alanxiaofeifei/HaiPhong/issues/15) 和 [四语短评](https://github.com/alanxiaofeifei/HaiPhong/issues/16) | 网站保持公开，优先选获准转载的官网图和实拍 |
| 最后 | [路线图片遮挡文字](https://github.com/alanxiaofeifei/HaiPhong/issues/14) | 手机和平板已复现 |

## 阶段 1　四语独立网址

- 网址沿用 alanzhu.dev 的习惯：`/` 简体、`/zh-tw/`、`/vi/`、`/en/`；每家店 `/p/<id>/`，其他语言加前缀。
- 筛选条件写进网址参数，发到 Zalo、微信或 LINE 后打开是同样的结果。
- Astra 指开发模型。沿用 Vite、原生 JavaScript、CSS、原数据路径和 Cloudflare Worker。分别维护静态页面模板和浏览器交互。
- 构建时生成多种图片尺寸。放大时使用原图，继续保留说明、菜单、价目表和图片署名。
- 每个页面有当前语言的正文、分享信息和其他语言链接。不存在的地址返回 404。压缩后首屏 JS 上限为 30 KB。
- 旧访客保存的收藏（`hp-guide-favorites`）和语言（`guide-lang`）要继续有效。

## 阶段 2：风格与动效

直接采用 alanzhu.dev 的公开样式，以它线上的 [styles.css](https://alanzhu.dev/styles.css) 为准：

| 用途 | 浅色 | 深色 |
| --- | --- | --- |
| 页面底色 | `#f6f7f4` | `#151d19` |
| 卡片底色 | `#fcfdfb` | `#1d2922` |
| 正文 | `#212b28` | `#e2e9e4` |
| 次要文字 | `#5c6862` | `#b1bfb5` |
| 分隔线 | `#d9dfda` | `#3a4a40` |
| 强调色（替换现在的酒红） | `#34614c` | `#a7d4b5` |
| 灯火橙 | `#f0a63c` | `#ffb84d` |

- 动效曲线：`cubic-bezier(0.22, 1, 0.36, 1)` 和 `cubic-bezier(0.16, 1, 0.3, 1)`。
- 灯火橙是唯一的暖色，只用于提醒和选中状态。
- 沿用笔触划线、滚动显现和页尾的山水小船。
- 标题用自托管的 Noto Serif SC，构建时自动收集标题用字生成子集，不要手工维护字表。简体、繁体分开取字，越南语字符也要包含。
- 不放全屏签名开场。这是在路上随手查的工具，打开就要看到内容，照片优先。
- 系统开启“减少动态效果”时，所有动画关闭。

## 阶段 3：便签与路线

- 右侧固定按钮，电脑上打开侧栏，手机上打开底部抽屉。
- 四个模板：今天、周六、周日、周末。清单可勾选，店铺卡片上有“加入计划”。
- 路线：拖动排序，显示估算距离和时间，一键打开 Google 地图导航。距离是直线估算，要写明。
- 存为图片：用画布直接画，不截网页。微信内不能直接下载，改为显示图片，长按保存。
- 只存在本机浏览器。页面要说明：换浏览器或清理数据就看不到；Safari 可能清掉 7 天没打开过的网站数据。所以提供“备份”和“恢复”。

## 阶段 4：留言板

- 类型：建议、纠错、推荐新店、夸一下。最多 500 字，昵称选填。
- 用 Turnstile 防机器人，[必须在服务器端验证](https://developers.cloudflare.com/turnstile/get-started/server-side-validation/)，再加频率限制。页面写明“只有管理员能看到”。
- 不记录 IP 原文；需要限流时存每天更换的哈希。
- 后台 `/admin/` 由 Cloudflare Access 保护，Worker 也要自己[验证 Access 令牌](https://developers.cloudflare.com/cloudflare-one/access-controls/applications/http-apps/authorization-cookie/validating-json/)，不能只靠网址规则。
- 给 ChatGPT 的只读接口：需要单独的令牌，不返回昵称和设备信息，电话和邮箱自动打码，只返回还没处理的留言。
- 后台有“复制本周留言”按钮。自动读取不通时，Alan 手动贴给 ChatGPT。

## 阶段 5：AI 问答

- 把访客当前语言的全部资料直接放进提示词，不需要向量库（一种语言压缩后只有 17–21 KB）。放在提示词开头，重复的部分按缓存价计费。
- 只答站内有的。没有就说明，并给出 Google、ChatGPT、Gemini 的链接。
- 回答附店铺卡片。模型只返回店铺 ID，由 Worker 核对存在后再显示。
- 模型写成可改的配置，先用 `gpt-6-luna`。2026-12-27 官方价：每百万 token 输入 $0.10、缓存输入 $0.01、输出 $0.50。上线前重新核对。估算每问最多约 $0.003，全站每天问满约 $1。
- 次数：每台设备每天 100 次，同一 IP 每天 200 次，全站每天 300 次。
  - 没有登录就只能认设备，清除 Cookie 可以绕过，所以还要有全站上限。
  - 宿舍共用 Wi‑Fi 会显示同一个 IP，所以不能只按 IP 限制。
- 请求设 `store: false`。不记录提问内容，只记次数。页面提示：问题会发给 OpenAI，不要填个人信息。
- OpenAI 支持越南和台湾，不支持中国大陆和香港。用 [`placement`](https://developers.cloudflare.com/workers/configuration/placement/) 把 Worker 固定在新加坡（`aws:ap-southeast-1`）或东京（`aws:ap-northeast-1`），避免从香港出口被拒。用中国手机卡漫游的访客可能被拒，提示改连宿舍 Wi‑Fi。
- 每次提问和留言都是不可信内容，只放进用户消息，不拼进系统提示词。
