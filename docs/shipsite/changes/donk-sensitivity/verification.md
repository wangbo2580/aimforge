# /guides/donk-sensitivity 上线验证清单

本页对应 Change：新增内页 donk sensitivity 指南（/guides/donk-sensitivity）。

## 实现状态（代码层面）

- 页面数据源：`src/data/guides.ts` 已包含 slug `donk-sensitivity` 的条目。
  - 标题/H1："donk Sensitivity Settings in CS2: DPI, eDPI and Sens"，覆盖目标词 donk sensitivity、donk DPI、donk eDPI、donk sens。
  - 首屏（"Quick Answer" 小节）直接给出 DPI 400、游戏内灵敏度约 3.1、eDPI 约 1240、cm/360 约 33.5，并注明数据日期（2026 年 6 月）与来源（公开职业选手设置数据库 + 配置/demo 交叉核对）及赛事间可能调整的 caveat。
  - 内链：指向首页 `/` 的 hub 链接，以及 `/tools/edpi-calculator`、`/tools/sensitivity-converter`、`/guides/sensitivity-guide`。
- Sitemap：`src/app/sitemap.ts` 通过 `getAllGuideSlugs()` 从 guides 数据源派生 guide 路由，新增条目自动进入 sitemap（文件内注释已说明），无需手工追加 URL。
- 路由渲染：`src/app/guides/[slug]/page.tsx` 通过 `generateStaticParams()` 为所有 guide slug 生成静态页面，并输出 canonical 与 Article/Breadcrumb JSON-LD。

## 上线前（由 CI / 运行时执行，本文件不代为声明结果）

- [ ] `build` 通过
- [ ] `lint` 通过
- [ ] 构建产物中存在 `/guides/donk-sensitivity` 静态页面
- [ ] sitemap.xml 中包含 `https://www.cs2practice.com/guides/donk-sensitivity`

## 上线后人工核对

- [ ] 线上访问 `https://www.cs2practice.com/guides/donk-sensitivity` 返回 HTTP 200
- [ ] 页面 title / H1 覆盖 donk sensitivity、donk DPI、donk eDPI 等目标词
- [ ] 首页 `/`、`/tools/edpi-calculator` 等内链目标可访问
- [ ] 线上 sitemap 含该 URL

## 提交收录

- [ ] Google Search Console：提交 `https://www.cs2practice.com/guides/donk-sensitivity` 的 URL 检查/收录请求，并重新提交 sitemap
- [ ] Bing Webmaster Tools：提交对应 URL

## 备注

- donk 的设置可能在赛事之间调整，页面正文已注明数据为最近广泛报道的快照；后续如数值变动，更新 `src/data/guides.ts` 中该条目的数值与 `updatedAt` 即可，sitemap 会随数据源自动更新。
