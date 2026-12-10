# QA 报告：/guides/cs2practice/ 链接解析、去重与 SEO 合规

- 策略记录：strat-2026-12-01-4efce8b6
- 任务：QA 审查（task_538603addbf94be299ca，Risk: low）
- 审查基准：仓库快照，pinned base `6875ca4bf8bf`
- 审查对象：
  - `src/app/guides/cs2practice/page.tsx`（静态路由、metadata、FAQPage JSON-LD）
  - `src/app/guides/cs2practice/Cs2practiceContent.tsx`（页面正文与全部内链）
  - `src/data/guides.ts` 中 slug 为 `cs2practice` 的数据条目（/guides 列表与 sitemap 的数据源）
  - `src/app/sitemap.ts`
- 审查方式：源码级静态审查，逐条比对每个内链目标与仓库中真实存在的路由文件或数据 slug。
- 结论：**PASS —— 4/4 验收项通过，无阻塞问题，本次未修改任何源码。** HTTP 200、build、lint 由运行时在本报告之后执行并记录，QA 不自证这些结果；上线需业主在预览中明确批准。

## 1. 内链解析（验收项 1）

`Cs2practiceContent.tsx` 共引用 17 个唯一内链目标，全部为站内相对路径，无外链：

| # | 链接 | 出现位置 | 存在性证据 |
| --- | --- | --- | --- |
| 1 | `/guides` | 面包屑 | `src/app/guides/page.tsx` 静态路由存在 |
| 2 | `/play` | 工具导览（瞄准训练器首页） | `src/app/play/page.tsx` 静态路由存在 |
| 3 | `/play/warmup` | 首屏主 CTA、热身章节、页脚 CTA（共 3 处） | `src/app/play/warmup/page.tsx` 静态路由存在 |
| 4 | `/play/gridshot` | 站点介绍要点 | `src/app/play/gridshot/page.tsx` 静态路由存在 |
| 5 | `/play/tracking` | 站点介绍要点 | `src/app/play/tracking/page.tsx` 静态路由存在 |
| 6 | `/play/flicking` | 站点介绍要点 | `src/app/play/flicking/page.tsx` 静态路由存在 |
| 7 | `/tools` | 首屏次级 CTA、工具导览 | `src/app/tools/page.tsx` 静态路由存在 |
| 8 | `/tools/sensitivity-converter` | 工具导览 | `src/app/tools/sensitivity-converter/page.tsx` 静态路由存在 |
| 9 | `/tools/edpi-calculator` | 工具导览 | `src/app/tools/edpi-calculator/page.tsx` 静态路由存在 |
| 10 | `/pro` | 工具导览 | `src/app/pro/page.tsx` 静态路由存在 |
| 11 | `/pro/donk` | 工具导览 | `/pro/[slug]` 动态路由，证据链见下 |
| 12 | `/commands` | 命令导览 | `src/app/sitemap.ts` 静态导入 `@/data/commands` 并在静态路由表列出 `/commands` 与 `/commands/config-troubleshooter`（模块或路由缺失则构建必失败），判定存在 |
| 13 | `/guides/sensitivity-guide` | 指南导览 | `src/data/guides.ts` 存在该 slug，经 `/guides/[slug]` 的 `generateStaticParams` 预生成 |
| 14 | `/guides/donk-sensitivity` | 指南导览 | 同上 |
| 15 | `/guides/donk-dpi` | 指南导览 | 同上 |
| 16 | `/guides/warm-up-routine` | 指南导览 | 同上 |
| 17 | `/guides/improve-aim-cs2` | 指南导览 | 同上 |

`src/data/guides.ts` 的 cs2practice 条目正文另引用 `/play/warmup`、`/tools/edpi-calculator`、`/pro/donk`，均为上表已验证目标。

`/pro/donk` 存在性证据链（四处独立、指向一致）：
1. `src/app/pro/[slug]/page.tsx` 含 `player.slug === 'donk'` 的专属 metadata 分支；
2. `src/app/sitemap.ts` 对 `getAllPlayerSlugs()` 全量生成 `/pro/<slug>`；
3. 仓库中早于本变更的三篇指南（donk-sensitivity、donk-dpi、donk-sens，发布日期 2026-10-09）正文多次链接 `/pro/donk`；
4. `src/app/pro/page.tsx` SEO 文案引用带日期的 donk 快照（800 DPI × 1.25 sens）。

说明：`src/data/pro-players.ts` 不在本次 QA 的可读快照内，因此该项为仓库内间接源码验证，非直接读取该数据文件。

变更要求的最低链接集核验：`/play/warmup` ✓；至少一个 `/tools/` 页 ✓（实际两个：edpi-calculator、sensitivity-converter）；`/pro/donk` ✓。

**判定：全部内链可解析，无指向不存在路由的链接。**

## 2. SEO 元素与 sitemap 收录（验收项 2）

| 检查项 | 实际值 | 含 CS2 Practice | 结果 |
| --- | --- | --- | --- |
| title | What Is cs2practice? Free Online CS2 Practice Aim Trainer & Guides | 是 | PASS |
| meta description | CS2 Practice explained: cs2practice is a free online CS2 practice site — … | 是（开头即 CS2 Practice） | PASS |
| H1（Cs2practiceContent） | What Is cs2practice? A Free Online CS2 Practice Tool Collection | 是 | PASS |

其他 SEO 项：
- canonical：`/guides/cs2practice` ✓
- OpenGraph title/description 已设置，主题同步 ✓
- FAQPage JSON-LD 内嵌于 `page.tsx` ✓
- sitemap：`src/app/sitemap.ts` 的 `guideRoutes` 由 `getAllGuideSlugs()` 生成；`src/data/guides.ts` 通过 `registeredGuides.push(cs2PracticeGuide)` 将 `cs2practice` 并入同一 `guides` 数组，故 sitemap 输出 `https://www.cs2practice.com/guides/cs2practice`（monthly，priority 0.7）✓

非阻塞观察：
- 页面可见 FAQ 为 6 条，FAQPage JSON-LD 含其中 5 条。schema 是可见内容的子集（合规方向：结构化数据不得包含页面不可见内容）；如需完全镜像可后续补第 6 条（Which page should I start on?）。
- 路由优先级：App Router 中静态段 `/guides/cs2practice` 优先于 `/guides/[slug]` 动态匹配，guides.ts 条目正文不会在第二个 URL 发布；整站仅一个 URL 承载该主题且 canonical 一致，属预期行为，非路由冲突。

**判定：SEO 元素与 sitemap 收录符合验收。**

## 3. 去重（验收项 3）

- 对照首页（`src/app/page.tsx` / HomeClient）：首页是工具型 hub（title：CS2 Aim Trainer — Free Online Aim Practice | CS2 Practice），本页是品牌词定义页（title 与 H1 均以 What Is cs2practice 开头）。title、H1、首段措辞与信息结构均不同，无段落复用；主题重叠（浏览器练枪、热身、灵敏度）以不同措辞和不同搜索意图覆盖——首页提供工具入口，本页回答 cs2practice 是什么。
- 对照现有 guides：与最相近的三篇（improve-aim-cs2 技法教学、warm-up-routine 15 分钟计划、sensitivity-guide 选灵敏度）在标题、章节结构与正文上无重合段落。本页不做技法教学，定位是站点定义 + 板块导览 + 三步上手 + FAQ。
- 站内定位：本页是唯一系统性回答站名词 cs2practice 的页面（此前该查询回落到首页），与 /、/guides、/tools、/play 互为补充而非复制。

**判定：与首页及现有页面内容不重复。**

## 4. 付费墙核验

- 本页全部 CTA 指向免费资源（/play/warmup、/tools/*、/pro/donk、/guides/*），无升级、购买或注册入口；正文与 FAQ 明确声明全部免费、无付费墙。符合变更要求（本页不设付费墙，CTA 只引导免费工具与例程）。

## 5. 结论与后续

| 验收项 | 结果 |
| --- | --- |
| 全部内链解析到已存在路由 | PASS |
| SEO 元素与 sitemap 收录符合验收 | PASS |
| 与首页及现有页面内容不重复 | PASS |
| QA 记录写入 docs/shipsite/changes/strat-2026-12-01-4efce8b6/ | PASS（本文件） |

- 无阻塞问题；可写范围内的 `src/app/pro/[slug]/page.tsx` 审查后确认无需改动，本次仅新增本 QA 报告。
- 后续步骤由运行时与业主执行：build 与 lint 检查、预览部署验证 /guides/cs2practice/ 返回 200、业主在预览中明确批准后方可上线（对应变更验收：QA 通过且业主预览明确批准后才上线）。
