# QA 证据 — /guides/cs2practice（cs2practice 品牌词指南页）

- Change：strat-2026-12-09-4efce8b6 — 新建指南页 /guides/cs2practice，覆盖品牌长尾词「cs2practice」；除该新页外不改任何现有内容
- Task：task_fde9bcd469ff4990be95 — QA 验证与合并证据（风险 low）
- 基准提交：ec2dd6b086387d1a8c4bff35ca1c2c5f74c17136（change 分支 shipsite/change-chg-dc32ef33fe484d22a553-v1）
- 方法：静态源码审查，读取范围限于本任务可读 glob（src/app/guides/cs2practice/**、src/data/guides.ts、docs/shipsite/changes/**、scripts/release-browser-qa.mjs）。预览/线上 200 确认与 requiredChecks（lint、build）由 runtime / 仓库 CI 执行并记录，本文件不自报检查结果。

## 1. 页面可达 — PASS（静态路由审查）

- 新页是独立路由目录 src/app/guides/cs2practice/，不依赖 guides/[slug] 动态段，也不依赖 src/data/guides.ts 的数据条目：page.tsx 导出默认页面组件（挂载全站 Header 与本页内容组件），Next.js App Router 按目录固定服务 /guides/cs2practice，构建后静态可达。
- 页面自带完整 metadata：title「What Is cs2practice? Free Online CS2 Aim Trainer & Guides」（含品牌词）、description、canonical /guides/cs2practice、openGraph article，并内嵌 FAQPage JSON-LD（4 问）。
- 预览/线上部署的 HTTP 200 由发布流水线与 requiredChecks 确认，本记录覆盖的是预渲染路由机制。

## 2. 首屏直接回答「cs2practice 是什么」— PASS

- 首屏 header 区块：H1「What Is cs2practice? A Free Online CS2 Practice Tool Collection」（中文：cs2practice 是什么？免费在线 CS2 练枪工具集合），下接导语直接回答——cs2practice 是免费的在线 CS2 练枪网站：浏览器瞄准训练器（Gridshot / Tracking / Flicking）、AI 热身流程、灵敏度指南与转换工具、职业选手设置数据库、输入诊断工具；全部免费、无需注册、无需下载。首屏内即含「Open the aim trainer」与「Browse the free tools」双 CTA。
- 变更大纲四节全部落地：① What cs2practice actually is（是什么）② How to practice with cs2practice（5 分钟热身流程 + 推荐练习节奏）③ Where everything lives（工具与指南导览，链接首页 aim trainer 与含 donk sensitivity 在内的灵敏度指南）④ FAQ（中英双语各 5 问）。
- 付费时刻：无——全站免费定位贯穿全文，转化路径指向工具使用（/play、/tools），页面无账号、付费或下载引导。

## 3. 内链目标 — PASS（可读范围内逐条核对，3 条留预览确认）

Cs2practiceContent.tsx 共 13 个唯一内链 href，逐条核对：

- 与 src/data/guides.ts 既有 slug 精确命中（5 条）：/guides/sensitivity-guide、/guides/donk-sensitivity、/guides/donk-dpi、/guides/warm-up-routine、/guides/improve-aim-cs2。
- 与已发布指南正文使用的 href 完全一致（5 条）：/play、/play/gridshot、/play/tracking、/play/flicking、/tools/sensitivity-converter——同一 href 在 guides.ts 多篇现有指南正文中使用；scripts/release-browser-qa.mjs 另在生产站访问 /tools/crosshair-generator、/pro、/pro/donk，佐证 /tools/ 与 /pro/ 路由体系存在。
- 待预览点击确认（3 条，目标页面源码在本任务可读 glob 之外）：/guides（面包屑）、/tools（工具中心）、/play/warmup（热身入口）。三条均为站内既有导航惯例路径，静态范围无法最终确认。若预览中任一 404，修复方式是仅改本新页的 href（例如面包屑改指 /，与 donk-sensitivity 指南 guides hub 链接惯例一致），不触碰任何现有页面。
- 页面无外链。

## 4. diff 仅新增文件 — PASS

- 作者任务（实现 /guides/cs2practice 指南页）补丁记录：2 个文件、0 处编辑，commit 0bcee35351b0，全部为新增：src/app/guides/cs2practice/page.tsx、src/app/guides/cs2practice/Cs2practiceContent.tsx。
- 交叉验证：基准提交上 src/data/guides.ts 的 guides 数组不含 cs2practice 条目——新页按变更要求刻意做成独立路由，未改 guides 数据、sitemap 代码或任何现有页面。
- 本任务自身唯一新增文件：docs/shipsite/changes/cs2practice-guide/qa-evidence.md（本文件）。至此整个 change 的 diff 仍只含新增文件，无任何现有文件被编辑。

## requiredChecks（lint、build）

- 由 runtime / 仓库 CI 执行并记录，本文件不自报。静态契约读取：page.tsx 为服务端 metadata + 默认导出的标准页面，Cs2practiceContent.tsx 为 'use client' 组件；依赖的 Header 与 useI18n 为全站既有模块，无新增依赖、无类型面变更，预期不引入 lint/build 回归。若 CI 报错，按报错修复本页两个新文件后重跑。

## 结论与合并边界

路由机制、首屏品牌词回答、可读范围内内链核对、仅新增文件 diff 均 PASS。合并上线以 (a) requiredChecks（lint、build）通过、(b) 预览部署上 /guides/cs2practice 实测 200 且第 3 节列出的 3 条 href 点击有效为准。合并、部署与搜索引擎收录提交是平台/站长动作，本 Agent 不代执行。

## 备注

- 本页不经 src/app/guides/[slug] 与 src/data/guides.ts。按仓库既有实现惯例（src/app/sitemap.ts 经 getAllGuideSlugs() 派生 guides 路由，见 docs/shipsite/changes/donk-sensitivity/verification.md）推断，本页不会自动进入 sitemap.xml；上线后如需加速收录，按该文档流程单独提交 /guides/cs2practice。
- scripts/release-browser-qa.mjs 当前不含 /guides/cs2practice 的检查项；该脚本不在本任务可写范围内，扩充浏览器 QA 用例留作后续任务。
- FAQPage JSON-LD 收录前 4 问，客户端渲染的第 5 问（Which page should I start on?）未入 schema，属常见做法，不影响验收。
