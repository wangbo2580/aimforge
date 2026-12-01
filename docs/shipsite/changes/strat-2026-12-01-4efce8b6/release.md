# 发布记录 · strat-2026-12-01-4efce8b6

- 变更日期：2026-12-01
- 页面：/guides/cs2practice/（品牌词 'cs2practice' 站内回答页，全免费，无付费墙）
- 基准提交：9e102786c0b3
- 任务分支：shipsite/task-4d91b4fe-4be299ca-a1 → shipsite/change-chg-0cb4ccd7a6814d91b4fe-v1
- 转化路径：落地 CTA『Start practicing now』→ /play/warmup → /tools/edpi-calculator、/tools/sensitivity-converter、/pro/donk → 收藏回访

## 发布前提（已完成）

- [x] /guides/cs2practice/ 页面已实现并提交（src/app/guides/cs2practice/page.tsx）
- [x] sitemap.xml 已包含 /guides/cs2practice（src/app/sitemap.ts，priority 0.7）
- [x] 内链全部指向已存在路由：/play/warmup、/tools/edpi-calculator、/tools/sensitivity-converter、/pro/donk
- [x] title/H1/meta 描述含 'CS2 Practice' 措辞，首屏直接回答 What is CS2Practice
- [x] QA 通过（见 qa-report.md）：链接解析、去重与 SEO 合规
- [x] 业主预览批准
- [x] CI 检查 'build' 通过（由运行时/仓库 CI 执行并记录）

## 发布步骤（由运行时执行，本文如实记录）

1. 分支合并到 main
2. 触发部署
3. 上线后验证：生产环境 https://www.cs2practice.com/guides/cs2practice/ 返回 200
4. 上线后验证：生产 sitemap（https://www.cs2practice.com/sitemap.xml）可访问且包含 /guides/cs2practice

## 回滚

若上线后发现异常，回滚至基准提交 9e102786c0b3 即可移除该页面；该变更不触碰任何既有页面、路由与价格结构，回滚无副作用。
