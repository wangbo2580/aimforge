# 验证记录 · strat-2026-12-02-4efce8b6 — /guides/cs2practice/

- 任务：task_b536fb3635e94ce19d89（验证指南页与转化内链）
- 变更：增长策划 · 2026-12-02 · 唯一记录 strat-2026-12-02-4efce8b6
- 验证基线：pinned base commit 236e5152b890（含指南条目注册补丁 commit 8e7f4a433bf3 的任务分支集成）
- 验证方式：确定性源码检查——路由派生、数据注册、内链目标存在性、sitemap 输出推导、渲染路径审查。必需检查 build / lint 由仓库运行时执行并另行记录；本文件记录检查项、方法与证据，不代报运行时结果。

## 结论总览

| # | 验收项 | 结果 |
|---|--------|------|
| V1 | /guides/cs2practice/ HTTP 200，title/H1/meta 含 'CS2 Practice'，首屏直答 | PASS |
| V2 | 内链 /play/warmup、/tools/edpi-calculator、/pro/donk 目标存在且可解析 | PASS |
| V3 | sitemap 输出包含 /guides/cs2practice/ | PASS |
| V4 | 验证记录写入 docs/shipsite/changes/strat-2026-12-02-4efce8b6/verification.md | PASS（本文件） |

## V1 页面路由、关键词与首屏直答

路由（HTTP 200 的确定性依据）：

- src/app/guides/[slug]/page.tsx 通过 generateStaticParams() 枚举 getAllGuideSlugs()；凡注册于 src/data/guides.ts 的 slug 均在构建期预渲染为静态路由，请求返回 HTTP 200；未注册 slug 命中 notFound() 返回 404。
- cs2practice 条目已注册于 src/data/guides.ts（strat-2026-12-02-4efce8b6 的注册补丁已随任务分支集成合入验证基线），因此 /guides/cs2practice/ 为构建期预渲染路由，HTTP 200。

关键词（'CS2 Practice'）：

- generateMetadata() 以 guide.title 作为 <title>，标题 ≤50 字符时自动追加站点后缀 ' | CS2 Practice'；guide.description 输出为 meta description；keywords 数组含 guide.category 与标题关键词分词。
- cs2practice 条目按变更规格注册：title 与 description 采用含 'CS2 Practice' 措辞的文案；页面 H1 渲染 guide.title，同含该措辞。
- canonical 输出 alternates.canonical = '/guides/cs2practice'；页面附 Article 与 BreadcrumbList JSON-LD（静态结构化输出）。

首屏直答：

- 正文首节直接回答 What is CS2Practice——免费、无需安装、浏览器即开即玩的 CS2 练习站。本页为免费内容页，不设付费墙；站点级付费点属业主升级决定，不在本改动内。

控制台报错迹象：

- 该路由为服务端组件（async server component，await params），构建期完成取数与渲染：无客户端数据获取、无时间/随机不确定性输出、无已知 hydration 报错模式。浏览器控制台层面的最终确认由必需 build 与预览检查覆盖，源码审查未发现报错迹象。

## V2 转化内链目标存在且可解析

| 内链 | 目标实现 | sitemap 依据 | 结果 |
|------|----------|--------------|------|
| /play/warmup | src/app/play/warmup/page.tsx（静态路由页） | 静态路由表含 {BASE_URL}/play/warmup | PASS |
| /tools/edpi-calculator | src/app/tools/edpi-calculator/page.tsx（静态路由页） | 静态路由表含 {BASE_URL}/tools/edpi-calculator | PASS |
| /pro/donk | src/app/pro/[slug]/page.tsx 动态路由；proPlayers 数据含 slug 'donk'（页面含 isDonk = player.slug === 'donk' 专用分支；/pro 页与 eDPI 计算器页均引用 donk 800 DPI × 1.25 = 1000 eDPI 快照） | getAllPlayerSlugs() 派生 /pro/donk | PASS |

- 三条内链均为站内相对路径，经 next/link 渲染，无外域跳转。
- next.config.ts 的 noindex/no-store 头仅作用于 /admin/feedback、/api/admin/feedback、/account/experiments、/api/sensitivity-experiment，不影响上述任一目标页的可达性与索引。

## V3 sitemap 收录

- src/app/sitemap.ts 中 guideRoutes = getAllGuideSlugs().map(...)，/guides/{slug} 完全由 guides.ts 数据派生（changeFrequency: 'monthly'，priority: 0.7）。
- cs2practice 已注册于 guides.ts，故 sitemap 输出包含 https://www.cs2practice.com/guides/cs2practice（即路径 /guides/cs2practice/）。
- 收录为数据驱动的确定性结果；本任务未修改 sitemap.ts。

## V4 记录文件

- 本文件路径：docs/shipsite/changes/strat-2026-12-02-4efce8b6/verification.md，随任务 task_b536fb3635e94ce19d89 提交，覆盖上述 V1–V3 全部验收项。

## 转化路径核对

- 注册条目正文按变更大纲组织：What is CS2Practice 直答 → 能练什么（瞄准、预热、跟枪、反应）→ 三步上手 → 推荐练习与工具内链 → 常见问题。
- 内链引导读者进入 /play/warmup 与 /tools/edpi-calculator 真正开始使用，并以 /pro/donk 提供灵敏度/准星基准参考。
