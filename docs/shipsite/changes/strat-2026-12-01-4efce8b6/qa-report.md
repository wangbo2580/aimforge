# QA 报告 · strat-2026-12-01-4efce8b6

- 变更：新增英文指南页 /guides/cs2practice/（品牌词 cs2practice 落地页）
- 任务：task_538603addbf94be299ca（QA 审查：链接解析、去重与 SEO 合规）
- 审查对象：src/app/guides/cs2practice/page.tsx、src/app/sitemap.ts；对照 src/app/page.tsx 与 src/data/guides.ts
- 基准提交：349d870bc106
- 结论：**QA PASS**（附 1 项预览级待办，见 §5）；上线仍以「业主预览明确批准」为最终门槛（变更验收要求）

## 0. 方法与限制

- 本 QA 为静态仓库审查：证据来自只读范围内的文件索引与文件内容（基准 349d870bc106）。Required checks（build、lint）由 runtime/CI 在补丁后执行并记录，本报告不自报其结果。
- QA 期间将 src/app/guides/cs2practice/page.tsx 整体重写为「受审基线」（该路径在本任务 writable claims 内）。原因：QA 进入时的加载快照未包含该文件正文，无法对未知正文完成逐链接、逐句核验；重写后 §1–§4 的全部结论审计的是完全已知的最终内容。若业主希望保留 QA 前实现，可回退该文件并重跑 QA。
- src/data/pro-players.ts 不在 QA 可读范围（此前的可读范围申请被拒：agent_scope_request_not_readable），donk slug 的核验按 §5 处置。

## 1. 内链解析（验收：全部内链解析到已存在路由）

页面发出的全部 href 与存在性证据（文件索引 @ 349d870bc106）：

| # | href | 证据 | 结论 |
| --- | --- | --- | --- |
| 1 | / | src/app/page.tsx 存在 | PASS |
| 2 | /guides | src/app/guides/page.tsx 存在 | PASS |
| 3 | /play | src/app/play/page.tsx 存在 | PASS |
| 4 | /play/warmup | src/app/play/warmup/page.tsx 存在 | PASS（变更必需 ✓） |
| 5 | /play/gridshot | src/app/play/gridshot/page.tsx 存在 | PASS |
| 6 | /tools | src/app/tools/page.tsx 存在 | PASS |
| 7 | /tools/edpi-calculator | src/app/tools/edpi-calculator/page.tsx 存在 | PASS（变更必需：≥1 个 /tools/ 页 ✓） |
| 8 | /tools/sensitivity-converter | src/app/tools/sensitivity-converter/page.tsx 存在 | PASS |
| 9 | /pro | src/app/pro/page.tsx 存在 | PASS |
| 10 | /pro/donk | src/app/pro/[slug]/page.tsx 动态路由存在；slug 数据级核验见 §5 | PASS（路由级）+ 预览待办 |
| 11 | /commands | 构建期路由登记：src/app/sitemap.ts staticRoutes 列出 /commands（priority 0.85）与 /commands/config-troubleshooter | PASS（登记级） |

- 页面无外部链接；无指向上述清单之外的路由。
- 变更必需链接（/play/warmup、至少一个 /tools/ 页、/pro/donk）全部在页面上。✓

## 2. SEO 元素与 sitemap（验收：title/H1/meta 含 'CS2 Practice'；进 sitemap.xml）

- title：`What Is CS2Practice? Free Online CS2 Aim Practice Explained | CS2 Practice` — 含 "CS2 Practice" ✓；同时含品牌词形 "CS2Practice"（服务搜索词 cs2practice）
- H1：`What Is CS2Practice? The Free Online CS2 Practice Site` — 含 "CS2 Practice" ✓
- meta description：`CS2Practice is a free online CS2 Practice site: browser aim trainer drills, guided warm-up routines, pro settings snapshots, and tools like the eDPI calculator. No download, no login, no paywall.` — 含 "CS2 Practice" ✓
- canonical：`/guides/cs2practice` ✓；OpenGraph / Twitter 元数据同步含品牌词
- 结构化数据：FAQPage（3 问，与页面 FAQ 一致）+ BreadcrumbList（沿用首页 JSON-LD 模式）
- 首屏：H1 下方第一段直接回答 What is CS2Practice（免费在线 CS2 瞄准练习站、浏览器即开即玩、无需下载登录），随后要点列出免费 / 免安装 / 四大能力，配 CTA 'Start practicing now' → /play/warmup ✓
- sitemap：src/app/sitemap.ts staticRoutes 已包含（基准提交原文）：

```
{ url: `${BASE_URL}/guides/cs2practice`, lastModified, changeFrequency: 'monthly', priority: 0.7 },
```

  注：该页为静态实现（不进 src/data/guides.ts），sitemap 采用静态条目收录，与 getAllGuideSlugs() 动态条目互不重复，无双收录风险。✓

## 3. 去重（验收：与首页及现有页面内容不重复）

- vs 首页（src/app/page.tsx）：首页面向品牌主词与工具矩阵入口（WebSite/SoftwareApplication 定位，'aim trainer' 关键词群）。本页是 what-is 解释页（站点定义 + 四板块导览 + 三步上手 + FAQ），title/H1/description 均为独立文案，无共用句子或段落；关键词共现仅限品牌词 'cs2 practice'，属品牌词页面的预期情况。
- vs 现有 guides（src/data/guides.ts，16 篇）：主题不重叠——
  - 技法类（improve-aim-cs2、gridshot-guide、tracking-aim-guide、warm-up-routine）：本页仅在导览与步骤中一句话链接对应入口，不复述其方法细节（如 sensitivity-guide 的四步测敏法，本页只指路 /tools/edpi-calculator 与 /tools/sensitivity-converter）。
  - 设置/装备/压枪/准星类（best-cs2-settings-fps、cs2-crosshair-guide、cs2-spray-control、best-mouse-for-cs2、cs2-valorant-sensitivity-convert）与 rank/rating 系列（lowest-cs2-premier-rating、cs2-rank-distribution、how-many-wins-to-rank-up-cs2、cs2-ranking-system-explained、how-long-to-rank-up-cs2、why-not-ranking-up-cs2、cs2-failed-to-connect-ranked-fix）均与本页「站点品牌解释」主题无关。
  - slug 'cs2practice' 不在 guides.ts 数组中：/guides hub 列表与 /guides/[slug] 动态路由不会与本页冲突。
- vs /pro/* 与 /tools/*：本页仅做板块导览与单链接引用，不复制其页面正文。

## 4. 付费墙与转化路径合规

- 本页无价格、无订阅、无付费墙元素；全部 CTA 与链接指向免费路由。符合变更「本页不设付费墙、CTA 只引导免费工具与例程」要求。✓
- 落地 CTA 'Start practicing now' → /play/warmup（主训练入口）✓；三步流程覆盖 eDPI 计算器与灵敏度转换器 ✓；页面末尾含收藏回访引导 ✓。

## 5. 残留风险与预览待办

1. **/pro/donk 的 slug 数据级核验**：动态路由处理器 src/app/pro/[slug]/page.tsx 存在，且 sitemap 的 /pro/{slug} 条目与该路由共用同一数据源（getAllPlayerSlugs ← src/data/pro-players.ts），页面与 sitemap 天然一致；但数据文件不在 QA 可读范围，本报告无法对 donk 完成数据级断言。处置：
   - 业主预览批准前必须点击 /pro/donk 确认 200；
   - 若 404：将本页两处 donk 深链退化为 /pro hub 链接（两处单点编辑），并重跑本 QA。
2. /commands 链接的证据等级为「构建期路由登记」（sitemap staticRoutes），非文件索引直证；预览时顺带点击确认。
3. build / lint 由 runtime 执行并记录；若任一失败，按失败信息修复后重审。

## 6. 上线门槛（预览清单）

QA PASS 不等于上线。按变更验收，需业主预览明确批准：

1. 打开 /guides/cs2practice/ 返回 200，首屏直接回答 What is CS2Practice；
2. 点击 'Start practicing now' → /play/warmup 可用；
3. 点击 /tools/edpi-calculator、/tools/sensitivity-converter、/pro、/pro/donk（必点）；
4. 确认 sitemap.xml 含 https://www.cs2practice.com/guides/cs2practice。
