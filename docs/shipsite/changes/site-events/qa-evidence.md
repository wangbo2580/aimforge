# site_events 路由与 analyticsTags 接线验证

任务：task_563b8e19c19340ef859f（site_events QA 证据与审查，风险 low）
基线提交：61484197cfea55e3eefd1607c220b3df1f06857d
证据位置：docs/shipsite/changes/site-events/qa-evidence.md（本文件）

## run_qa_checks 数据行 → 检查映射

自动检查文件：tests/site-events.test.ts（新增）。运行：`node --experimental-strip-types --test tests/site-events.test.ts`

1. 数据行一：路由存在并响应成功（POST /api/_site/events）
   - 覆盖测试：第 1—3 条。
   - 成功路径：构造同源 POST（origin=https://www.cs2practice.com，payload 为 name=page_view、path=/、props），经 withDbBinding 把内存 D1 stub（prepare/bind/run）作为数据属性注入 process.env.DB，调用 src/app/api/_site/events/route.ts 导出的 POST 处理器；断言 200、cache-control 为 private, no-store, max-age=0、响应体 success=true、id 匹配 ^evt_[0-9a-f]{16}$，且执行了 INSERT INTO shipsite_events (id, name, path, props, occurred_at)，五列取值与请求和生成时间对应，存储的 props JSON 含 analyticsTags 键。
   - 负路径：非法 JSON、缺 name、空 path 各返回 400 且零次写库；DB 绑定缺失返回 503，不伪造成功。
2. 数据行二：代码读取 analyticsTags
   - 覆盖测试：第 4 条源码合同 + 第 1 条存储断言。
   - 断言 route.ts 读取 process.env.ANALYTICS_TAGS，并把 analyticsTags 并入存储 props（{ ...props, analyticsTags }）；断言 site-events.ts 以 SITE_EVENTS_ENDPOINT = /api/_site/events 上报，并维护 SITE_KEY_EVENTS 与 reportSitePageView。
3. 补充覆盖（单一 helper，按发生时刻上报）
   - reportSitePageView / forwardSiteKeyEvent：每次调用恰好一个 POST 到 /api/_site/events，带 occurred_at 与规范化后的 analyticsTags（≤10 个，trim、去空）；不在 SITE_KEY_EVENTS 内的事件名被忽略。
   - initSiteEvents：route readiness 恰好一次 page_view；pushState、replaceState、popstate 仅对每个新 path 各报一次，同 path 去重——不是页面加载时批量发送。

## 结果记录边界

- 以上检查由 Shipsite 的确定性 runtime / 仓库 CI 在交接后执行并记录；repository CI（tests + lint）与 quality review sign-off 是本任务的 required checks，不由代理自报，本文件不写通过数字。
- 本任务没有向生产或预览发起真实 POST：成功路径在处理器层验证，D1 为内存 stub，不写真实 D1，也不证明生产 DB 绑定或 ANALYTICS_TAGS 环境变量已配置。
- shipsite_events 迁移应用到 preview 与 production 属发布/运维动作，不在本任务可写范围；以其发布流水线记录为准。
- 若测试进程无法加载 next/server（路由模块依赖），第 1—3 条路由测试会失败，第 4—6 条（源码合同与 helper 行为）不受影响；恢复方式是在支持 Next 的测试运行器里执行路由测试。
- 变更验收「The live home page loads site_events」以 Shipsite 发布后读取正式站为准，本任务不提前宣称达成。

## 验收对应

- Automated check hits POST /api/_site/events and confirms success response → 第 1 条（另附 400/503 负路径）。
- Check confirms code references analyticsTags → 第 1 条存储断言 + 第 4 条源码合同。
- Evidence file written → 本文件。
