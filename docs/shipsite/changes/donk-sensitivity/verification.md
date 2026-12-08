# donk-sensitivity 上线验证记录

页面：`/guides/donk-sensitivity`
基准：f96f9ca5ae4e

## 数据与渲染链路

- 内容条目：`src/data/guides.ts` 中 slug 为 `donk-sensitivity` 的 Guide（publishedAt 2026-10-09）。
- 路由：`src/app/guides/[slug]/page.tsx` 通过 `generateStaticParams()` + `getAllGuideSlugs()` 预渲染，`getGuideBySlug('donk-sensitivity')` 命中即返回 200；canonical 为 `/guides/donk-sensitivity`。
- Sitemap：`src/app/sitemap.ts` 经 `getAllGuideSlugs()` 派生所有 `/guides/*`，构建产物 `sitemap.xml` 必然包含 `https://www.cs2practice.com/guides/donk-sensitivity`。

## 关键词覆盖核对

- 标题/H1："donk Sensitivity in CS2: 1.25 Sens, 800 DPI, 1000 eDPI"——覆盖 donk sensitivity、donk DPI、donk eDPI。
- description：含 "donk plays CS2 with 1.25 sensitivity at 800 DPI — 1000 eDPI"，覆盖 donk sens / donk sensitivity cs2。
- 首屏正文：H2 下一句话直接给出 DPI 800、灵敏度 1.25、eDPI 1000、cm/360 约 41.5，并注明数据日期 2026-10-09 与来源（/pro/donk 快照，经比赛客户端截图与 Team Spirit 名单交叉核对）。

## 内链核对

- Hub 链接：正文尾部指向 `/`（guides hub）。
- 工具内链：`/tools/edpi-calculator`、`/tools/sensitivity-converter`、`/tools/mouse-dpi-test`。
- 相关页内链：`/pro/donk`、`/guides/donk-dpi`、`/guides/sensitivity-guide`、`/play/gridshot`。

## 上线与提交收录步骤（平台/站长执行，本 Agent 不代执行）

1. CI 运行 `build` 与 `lint`，全部通过。
2. 合并到 main 并部署。
3. 线上验证 `GET /guides/donk-sensitivity` 返回 200，title/H1 与上述一致。
4. 抓取线上 `/sitemap.xml` 确认含目标 URL。
5. 提交收录：Google Search Console 提交 sitemap（或对单 URL 用网址检查请求编入索引）；Bing Webmaster Tools 提交同一 sitemap。

## 已知跟进项

- `/guides/donk-dpi` 正文链接了 `/guides/donk-sens`，该 slug 由同一 Change 的并行任务交付；若上线时仍不存在会 404，需在该任务合并后复核。
