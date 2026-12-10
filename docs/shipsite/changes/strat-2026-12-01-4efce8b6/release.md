# 发布记录：/guides/cs2practice/ 合并并发布

- 策略记录：strat-2026-12-01-4efce8b6
- 任务：合并并发布指南页（task_28159f1ca4bd41b1a151，Risk: low）
- 发布基准：变更分支集成提交 `686ee17996d3`（与本次任务 pinned base 一致，即实现与 QA 均已包含在待合并分支上）
- 发布日期：2026-12-02

## 发布内容

本次发布仅包含一页新增，不改整站结构与价格：

- `src/app/guides/cs2practice/page.tsx` — 静态路由 `/guides/cs2practice`，metadata（title / description 均含 'CS2 Practice' 措辞）、canonical `/guides/cs2practice`、FAQPage JSON-LD
- `src/app/guides/cs2practice/Cs2practiceContent.tsx` — 页面正文：首屏直接回答 What is CS2Practice + 『Start practicing now』CTA（→ /play/warmup）、四大板块导览（Play / Tools / Pro / Commands）、三步上手、FAQ；全部内链指向已存在路由（含 /play/warmup、/tools/edpi-calculator、/tools/sensitivity-converter、/pro/donk）
- `src/data/guides.ts` — slug `cs2practice` 的双语数据条目，经 `registeredGuides.push` 并入同一数组，为 /guides 列表页与 sitemap 的单一数据源
- `src/app/sitemap.ts` — 无需修改：guideRoutes 由 `getAllGuideSlugs()` 动态生成，自动输出 `https://www.cs2practice.com/guides/cs2practice`（monthly，priority 0.7）

付费时刻按策略执行：本页不设付费墙，全部 CTA 只引导免费工具与例程。

## 前置审查记录

- QA 报告：本目录 `qa-report.md`，结论 PASS（4/4 验收项通过：内链全部可解析、SEO 与 sitemap 收录、与首页及现有页面去重、付费墙核验）。
- QA 报告为源码级静态审查，未自证 HTTP 200 / build / lint；这些由运行时检查并记录。

## 集成与提交链

- 实现任务分支：`shipsite/task-4d91b4fe-4a36b89f-a2`（commit `9e1a5c7d6cb5`，3 个文件）
- QA 任务分支：`shipsite/task-4d91b4fe-4be299ca-a2`（commit `4132873a2946`，本 QA 报告）
- 变更分支：`shipsite/change-chg-0cb4ccd7a6814d91b4fe-v1-on-bab047c6`，两次集成后 HEAD `686ee17996d3`

## 上线门禁与待运行时/业主执行项

按变更验收『QA 通过且业主预览明确批准后才上线』，以下步骤在本次记录写入后由运行时与业主执行并另行记录，本文件不自证其结果：

1. 变更分支合并到 main，运行 required check `build`
2. 触发部署，预览环境验证 `/guides/cs2practice/` 返回 200
3. 业主在预览中明确批准
4. 生产验证：`https://www.cs2practice.com/guides/cs2practice/` 返回 200；`https://www.cs2practice.com/sitemap.xml` 可访问且包含 `/guides/cs2practice`

## 验收映射

| Task 验收项 | 状态 |
| --- | --- |
| main 分支包含该页实现且 CI 通过 | 实现已包含在待合并分支；合并与 build 由运行时执行并记录 |
| 生产环境 /guides/cs2practice/ 返回 200 | 待部署后由运行时验证 |
| 生产 sitemap 包含 /guides/cs2practice/ | 数据源已就绪（getAllGuideSlugs）；待生产验证 |
| 发布记录写入 docs/shipsite/changes/strat-2026-12-01-4efce8b6/release.md | 本文件 |
