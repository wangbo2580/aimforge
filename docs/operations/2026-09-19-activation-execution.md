# 2026-09-19 周复盘后执行：首次价值、续练、可靠性与页面入口

## 范围与边界

用户已授权按周复盘规划开始实现。此轮交付现有免费/Pro路径修补与首次价值优化；不改变定价、支付平台、订阅权限、免费云端额度、AI额度或发布开关。没有部署、生产业务写入、用户联系或外链发布。

仓库已有广告相关未提交修改，保持原样；本轮没有修改 package.json、广告组件、全局Providers、广告布局及既有09-14运营记录。构建/回归包含当前完整工作树，不能因此宣称已审计或授权发布这些其他改动。

## 已实现

1. 首轮结果前置下一步练习：根据当轮可信的空枪/目标过期/跟枪覆盖提示练习动作。不根据单轮推断长期弱点、CS2段位或最佳灵敏度，不降低个人计划原有跨日基线门槛。
2. 一键续练恢复不可变记录中的时长、难度参数、灵敏度及精确movement factor，避免仅跳转到同模式而使用新设置。输入模式仍由浏览器决定并明确提醒；不同输入形成独立比较条件。旧/缺快照记录只提供“打开并检查设置”，不假称已恢复。
3. 结果页续练同模式会真正重启；训练计划/热身内部不强行覆盖流程。跨模式正常导航；本地记录不自动上传。
4. 所有 GameCanvas 训练入口按实际Pointer Lock与输入能力检查，触控-only/缺API设备显示桌面链接与免费配置/地图入口，不能反复触发假的训练失败。带鼠标且有支持的混合设备不按UA封禁。
5. 鼠标锁定统计升级 pointer_lock_v3：能力不足与实际失败分开；退出/失去capture记录为暂停。倒计时释放capture取消启动，卸载清理定时器。重练请求保留原始点击授权，不再放进100ms定时器。
6. 新增 activation_v1 事件 baseline_next_step_view/click、personal_program_preview_state；保留 qualified_pro_offer 独立事件与真实跨日条件，排除非有限/非整数天数。没有把新事件拼回旧留存数据。
7. Viewmodel复制异常明确提示手动复制，失败不发完成事件；补“应用→验证→地图/配置排错”可追踪入口。Funny准星增加游戏内验证路径；地图家族增加Mirage/Dust2互链。没有生成新薄页、改主词或伪造游戏内实测。

## 验证与尚未通过的门禁

- 全部 *.test.ts：97/97 PASS（其中本轮新增8项）。TypeScript、ESLint、production build通过；最终浏览器结果见下方证据文件。
- 本地匿名个人计划和灵敏度实验GET/POST均返回401，private/no-store；未绕过登录/Pro权限。
- 本地浏览器使用独立headless Edge上下文；禁外部请求与API写入，正常鼠标锁定和实际短训练，历史跨日分支只在隔离浏览器用合成历史验证。不得当作真实用户留存、生产GA4收数或已登录云端全链路证明。
- 当前环境没有agent-browser CLI，使用预装Playwright执行等价检查。截图已人工查看；没有新安装依赖。
- 本地个人计划公开报价开关默认关闭；为覆盖已批准的公开报价分支，QA构建进程临时设置 NEXT_PUBLIC_PERSONAL_PROGRAM_OFFER_ENABLED=true，未改 .env.local、生产环境或源码开关。
- 真实已登录Pro创建→云保存→任务完成→跨日复测，仍需真实授权账号验收。规则/权限测试不替代该验收；实际付款、两日/七日经过和游戏客户端兼容性未验证。

证据：`docs/audits/2026-09-19-activation/browser-results.json`、`first-run-desktop.png`、`touch-input-gate.png`；复现脚本 `scripts/activation-browser-qa.mjs`（环境变量CS2_QA_PACKAGE_ROOT指向含playwright的预装node_modules；仅允许localhost）。

## GA4 平台配置：BLOCKED / PERMISSION_DENIED

9月19日通过Admin API只读检查CS2属性523474313，自定义维度为空。按此次实现授权尝试创建第一个维度measurement_version，平台返回403 PERMISSION_DENIED，立即停止，无维度创建成功，没有重试、改变IAM或提升账号权限。

需要该属性Editor权限，或管理员手工创建以下**事件级**自定义维度（显示名称可自行选，事件参数名必须一致）：

- measurement_version
- observed_day_number
- days_since_cohort_start
- day_basis
- failure_reason
- ui_source
- preview_state
- setup_restored
- prompt_state
- training_day_count
- has_cross_day_comparison
- auth_state
- capability
- focus

不注册用户ID、原始cohort日期、完整comparison key、URL查询串等高基数字段。注册后重新核对Data API metadata，并以新收集窗口验收，不承诺历史补数。

脚本：Growth Console `analysis/2026-09-19-cs2-ga4-dimensions.ts`，默认只读；`--apply`为显式注册并回读验证，已有同参数EVENT维度跳过；错误即停止。回执：`data/reports/cs2practice-weekly-2026-09-19/ga4-dimensions-check.json`、`ga4-dimensions-apply.json`。

官方API合同：[Google Analytics customDimensions.create](https://developers.google.com/analytics/devguides/config/admin/v1/rest/v1beta/properties.customDimensions/create)。代码埋点已接入不等于GA4维度已注册或转化已改善。

## 完整个性化周期体验：提案，不擅自改权益

建议合同：每个非匿名账号一次7日个性化计划体验；先免费积累真实基线，用户主动开始后最多14个自然日完成同一周期（允许有边界的补练），不要求绑卡、不自动扣款、不自动续费。包含同一周期的计划保存、任务加载、原条件复测和一次周期总结；期间相关训练记录应足够保留以完成复测。期满保留已生成报告可读，新的连续调整周期属于Pro；不删除原有免费本地记录，不缩减既有付费权益。

本提案暂不包含灵敏度A/B实验或额外AI调用额度。不得只放开前端按钮：需明确试用开始/截止/已使用状态、服务端鉴权、账户归属/RLS、记录保留、重复领取边界和付费升级衔接后再实现。免费3条云历史与完整周期所需记录存在冲突，不能静默扩大或沿用错误额度。

该合同尚待用户确认，当前实现没有放开免费Pro，也没有上线试用；现有免费首轮提示和同条件续练已经改善，不需要等待试用上线。

## 下一验收与发布

- 本地验证通过后：只提交本轮明确文件，排除广告工作树；是否合并其他改动与发布单独确认。
- D1：真实匿名/登录/Pro路径、同设置续练、发布版本事件、GA4维度状态；排除测试数据。
- D3：初步提示点击→下一次有效训练、可比训练记录、计划查看/创建/任务采用；事件按人去重而非直接相除当严格漏斗。
- D7：同版本跨日cohort、真实计划复测采用；新页面看抓取/收录/曝光/工具任务行为，不以链接存在冒充流量提升。
- 30—50个合格报价用户与真实付款是后续门禁，不将本地夹具、泛曝光或机器人QA算入。

最终本地浏览器8项检查PASS，pageerror为0：主页、Viewmodel复制失败/成功、配置排错跳转、有效首轮提示与重练/倒计时取消、合成跨日合格报价展示与点击、修改设置后从训练中心恢复原时长/精确灵敏度、地图互链、390px触控提示与零假失败。截图已查看。外部脚本请求被拦截，pageerror为0不等于第三方广告/生产登录已验证。

实现验收时状态：LOCAL_VERIFIED（本轮改动）；GA4平台注册BLOCKED；真实已登录Pro云端全链路NOT_VERIFIED。没有用本地通过覆盖这两项缺口。

## 用户批准发布

用户随后明确要求“提交并部署”。本轮仅提交上述训练体验与入口改动和对应测试/证据，排除原有广告工作树。使用 Git main 触发生产构建，不上传包含其他改动的本地构建产物。最终提交SHA、部署READY与正式域名交互回执写入 Growth Console 的CS2站点current-state；发布成功不等于GA4权限、真实登录Pro全链路或经营效果已通过。
